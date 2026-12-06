/**
 * Hedera testnet tooling for the Trueque contract.
 *
 *   npx tsx scripts/hedera.mts compilar    build ABI and bytecode
 *   npx tsx scripts/hedera.mts cuentas     create agent, silo and buyer accounts
 *   npx tsx scripts/hedera.mts registro    deploy the registry of desks and create the shared tokens (once)
 *   npx tsx scripts/hedera.mts desplegar   deploy the show desk with its topic, owned by the operator
 *   npx tsx scripts/hedera.mts mesa <0x>   open a desk with the opening book for a wallet
 *   npx tsx scripts/hedera.mts escenario   run the whole cycle and check every balance
 *   npx tsx scripts/hedera.mts estado      print the book as the app reads it
 *   npx tsx scripts/hedera.mts sembrar [s] load the supplier's opening book on a fresh contract;
 *                                          one credit falls due in `s` seconds (default 600)
 *
 * Reads keys from .env.local and never prints them. Public identifiers go to
 * src/lib/chain/deployment.json.
 */
import { createRequire } from "node:module";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";
import { ethers } from "ethers";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ENV = resolve(raiz, ".env.local");
config({ path: ENV, quiet: true });

const SALIDA = resolve(raiz, "contracts/out/Trueque.json");
const ABI = resolve(raiz, "src/lib/chain/trueque.abi.json");
const DESPLIEGUE = resolve(raiz, "src/lib/chain/deployment.json");

const RPC = process.env.HEDERA_RPC_URL ?? "https://testnet.hashio.io/api";
const MIRROR = process.env.HEDERA_MIRROR_URL ?? "https://testnet.mirrornode.hedera.com";
const provider = new ethers.JsonRpcProvider(RPC, { chainId: 296, name: "hedera-testnet" }, { staticNetwork: true });

const GRANOS = { soya: 0, maiz: 1, trigo: 2 } as const;
const DOLAR = 255;

function clave(nombre: string) {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta ${nombre} en .env.local`);
  return valor;
}

const cartera = (nombre: string) => new ethers.Wallet(clave(nombre), provider);

function leerJson<T>(ruta: string): T {
  if (!existsSync(ruta)) throw new Error(`Falta ${ruta}. Corre el paso anterior.`);
  return JSON.parse(readFileSync(ruta, "utf8")) as T;
}

function escribirJson(ruta: string, datos: unknown) {
  mkdirSync(dirname(ruta), { recursive: true });
  writeFileSync(ruta, JSON.stringify(datos, null, 2) + "\n");
}

type Despliegue = {
  red: string;
  chainId: number;
  trueque: string;
  truequeId: string;
  tokens: Record<string, { evm: string; id: string }>;
  cuentas: Record<string, { evm: string; id: string }>;
  tema?: string;
  /** The Mesas contract: which desk belongs to which supplier. */
  registro?: string;
};

/** Hedera account or contract id (0.0.x) for an EVM address. */
async function idDe(direccion: string, tipo: "accounts" | "contracts" | "tokens" = "accounts") {
  for (let intento = 0; intento < 12; intento++) {
    const r = await fetch(`${MIRROR}/api/v1/${tipo}/${direccion}`);
    if (r.ok) {
      const j = (await r.json()) as Record<string, string>;
      return j.account ?? j.contract_id ?? j.token_id;
    }
    await new Promise((ok) => setTimeout(ok, 2500));
  }
  throw new Error(`El nodo espejo no conoce ${direccion}`);
}

/** HTS token addresses are the token number as a long-zero address. */
const idToken = (direccion: string) => `0.0.${BigInt(direccion)}`;

/** Sends a contract call. Calls that touch HTS cannot be estimated, so they get a fixed limit. */
async function enviar(contrato: ethers.Contract, metodo: string, args: unknown[], extra: ethers.Overrides = {}) {
  let gasLimit = 1_500_000n;
  try {
    gasLimit = ((await contrato[metodo].estimateGas(...args, extra)) * 13n) / 10n;
  } catch {
    // keep the fixed limit
  }
  const tx = await contrato[metodo](...args, { gasLimit, ...extra });
  const recibo = await tx.wait();
  if (recibo.status !== 1) throw new Error(`${metodo} falló: ${tx.hash}`);
  return recibo as ethers.TransactionReceipt;
}

// ---------------------------------------------------------------------------

async function compilar() {
  const require = createRequire(import.meta.url);
  const solc = require("solc");
  const fuente = readFileSync(resolve(raiz, "contracts/Trueque.sol"), "utf8");
  const fuenteMesas = readFileSync(resolve(raiz, "contracts/Mesas.sol"), "utf8");
  const salida = JSON.parse(
    solc.compile(
      JSON.stringify({
        language: "Solidity",
        sources: { "Trueque.sol": { content: fuente }, "Mesas.sol": { content: fuenteMesas } },
        settings: {
          optimizer: { enabled: true, runs: 200 },
          viaIR: true,
          evmVersion: "cancun",
          outputSelection: { "*": { "*": ["abi", "evm.bytecode.object", "evm.deployedBytecode.object"] } },
        },
      }),
    ),
  );
  const errores = (salida.errors ?? []).filter((e: { severity: string }) => e.severity === "error");
  for (const e of salida.errors ?? []) console.log(e.formattedMessage);
  if (errores.length) throw new Error("No compila");

  const c = salida.contracts["Trueque.sol"].Trueque;
  escribirJson(SALIDA, { abi: c.abi, bytecode: "0x" + c.evm.bytecode.object });
  escribirJson(ABI, c.abi);
  const m = salida.contracts["Mesas.sol"].Mesas;
  escribirJson(resolve(raiz, "contracts/out/Mesas.json"), { abi: m.abi, bytecode: "0x" + m.evm.bytecode.object });
  escribirJson(resolve(raiz, "src/lib/chain/mesas.abi.json"), m.abi);
  console.log(`Compilado. Código desplegado: ${c.evm.deployedBytecode.object.length / 2} bytes (límite 24576)`);
}

/**
 * Deploys the registry of desks, which is also the treasury of the tokens,
 * and creates the four tokens in it. Once: redeploying forgets every desk.
 */
async function registro() {
  const { abi, bytecode } = leerJson<{ abi: ethers.InterfaceAbi; bytecode: string }>(resolve(raiz, "contracts/out/Mesas.json"));
  const operador = cartera("HEDERA_PRIVATE_KEY");
  const desplegado = await new ethers.ContractFactory(abi, bytecode, operador).deploy({ gasLimit: 3_000_000n });
  await desplegado.waitForDeployment();
  const direccion = await desplegado.getAddress();
  const c = new ethers.Contract(direccion, abi, operador);
  console.log(`Registro: ${direccion}`);

  const tokens: Despliegue["tokens"] = {};
  const lista: [string, number, string, string, number][] = [
    ["soya", GRANOS.soya, "AgroPlaza Soya", "SOYA", 3],
    ["maiz", GRANOS.maiz, "AgroPlaza Maiz", "MAIZ", 3],
    ["trigo", GRANOS.trigo, "AgroPlaza Trigo", "TRIGO", 3],
    ["dolar", DOLAR, "AgroPlaza Dolar de prueba", "USDP", 6],
  ];
  for (const [nombre, tipo, largo, simbolo, decimales] of lista) {
    await enviar(c, "crearToken", [tipo, largo, simbolo, decimales], { value: ethers.parseEther("25"), gasLimit: 1_500_000n });
    const evm: string = await c.token(tipo);
    tokens[nombre] = { evm, id: idToken(evm) };
    console.log(`  ${nombre}: ${tokens[nombre].id}`);
  }
  const despliegue = leerJson<Despliegue>(DESPLIEGUE);
  despliegue.registro = direccion;
  despliegue.tokens = tokens;
  escribirJson(DESPLIEGUE, despliegue);
}

async function cuentas() {
  const operador = cartera("HEDERA_PRIVATE_KEY");
  for (const [nombre, variable] of [
    ["agente", "AGENT_PRIVATE_KEY"],
    ["silo", "SILO_PRIVATE_KEY"],
    ["comprador", "BUYER_PRIVATE_KEY"],
  ]) {
    if (process.env[variable]) {
      console.log(`${nombre}: ya existe`);
      continue;
    }
    const nueva = ethers.Wallet.createRandom();
    // Sending HBAR to a new EVM address creates the account on Hedera.
    const tx = await operador.sendTransaction({ to: nueva.address, value: ethers.parseEther("60") });
    await tx.wait();
    appendFileSync(ENV, `${variable}=${nueva.privateKey}\n`);
    console.log(`${nombre}: ${nueva.address} (${await idDe(nueva.address)})`);
  }
}

/** Deploys the show desk, owned by the operator account, with no book. */
async function desplegar() {
  const { crearMesa } = await import("../src/agent/mesa");
  const operador = cartera("HEDERA_PRIVATE_KEY");
  const mesa = await crearMesa(operador.address, { libro: false, decir: console.log });
  const despliegue = leerJson<Despliegue>(DESPLIEGUE);
  despliegue.trueque = mesa.trueque;
  despliegue.truequeId = await idDe(mesa.trueque, "contracts");
  despliegue.tema = mesa.tema ?? undefined;
  escribirJson(DESPLIEGUE, despliegue);
  console.log(`Desplegado: ${despliegue.truequeId}`);
}

/** Opens a desk for any wallet, as the app does when one connects. */
async function mesa() {
  const { crearMesa } = await import("../src/agent/mesa");
  const cuenta = process.argv[3];
  if (!cuenta || !ethers.isAddress(cuenta)) throw new Error("Uso: mesa <dirección 0x de la wallet>");
  const m = await crearMesa(cuenta, { decir: console.log });
  console.log(`Mesa de ${cuenta}: ${m.trueque}, tema ${m.tema}`);
}

async function escenario() {
  const abi = leerJson<ethers.InterfaceAbi>(ABI);
  const d = leerJson<Despliegue>(DESPLIEGUE);
  const como = (variable: string) => new ethers.Contract(d.trueque, abi, cartera(variable));
  const proveedor = como("HEDERA_PRIVATE_KEY");
  const agente = como("AGENT_PRIVATE_KEY");
  const silo = como("SILO_PRIVATE_KEY");
  const comprador = como("BUYER_PRIVATE_KEY");
  const dirProveedor = d.cuentas.proveedor.evm;
  const dirComprador = d.cuentas.comprador.evm;

  let fallos = 0;
  const igual = (nombre: string, real: bigint | boolean, esperado: bigint | boolean) => {
    const bien = real === esperado;
    if (!bien) fallos++;
    console.log(`${bien ? "ok  " : "MAL "} ${nombre}: ${real}${bien ? "" : ` (esperado ${esperado})`}`);
  };
  const rechaza = async (nombre: string, llamada: () => Promise<unknown>) => {
    try {
      await llamada();
      fallos++;
      console.log(`MAL  ${nombre}: debía rechazarse`);
    } catch {
      console.log(`ok   ${nombre}: rechazado`);
    }
  };
  const usd = (n: number) => BigInt(Math.round(n * 1e6));
  const SOYA = GRANOS.soya;
  const cond = { margenBps: 1100, recargoTempranoBps: 500, diasTemprano: 21, recargoTardioBps: 800, umbralBps: 8000 };
  const sufijo = Date.now().toString(36);
  const a = ethers.id(`escenario-a-${sufijo}`);
  const b = ethers.id(`escenario-b-${sufijo}`);
  const ahora = () => Math.floor(Date.now() / 1000);
  const lejos = () => ahora() + 90 * 86400;

  console.log("— preparación");
  await enviar(agente, "publicarPrecio", [SOYA, usd(300)]);
  await enviar(proveedor, "fijarCliente", [a, 0]);
  await enviar(proveedor, "fijarCliente", [b, 0]);
  await enviar(agente, "fijarCliente", [a, 60_000]);
  await enviar(agente, "fijarCliente", [b, 200_000]);
  await enviar(proveedor, "fondearPrueba", [dirComprador, usd(50_000)]);
  const fondo0: bigint = await proveedor.saldoUsd(dirComprador);
  const caja0: bigint = await proveedor.saldoUsd(dirProveedor);

  console.log("— crédito dentro del tope");
  const n0: bigint = await proveedor.totalPromesas();
  // US$ 3.000 a 300 con 11% de margen = 11.100 kg
  await enviar(agente, "abrirPromesa", [a, SOYA, usd(3000), lejos(), cond]);
  const p1 = n0;
  igual("promesa 1 pendiente (kg)", await proveedor.pendienteDe(p1), 11_100n);

  console.log("— condiciones fuera de rango y cliente desconocido");
  await rechaza("margen de 20%", () =>
    agente.abrirPromesa.staticCall(a, SOYA, usd(100), lejos(), { ...cond, margenBps: 2000 }),
  );
  await rechaza("recargo de 15%", () =>
    agente.abrirPromesa.staticCall(a, SOYA, usd(100), lejos(), { ...cond, recargoTardioBps: 1500 }),
  );
  await rechaza("cliente desconocido", () =>
    agente.abrirPromesa.staticCall(ethers.id("nadie"), SOYA, usd(100), lejos(), cond),
  );
  await rechaza("supera la capacidad del cliente", () =>
    agente.abrirPromesa.staticCall(a, SOYA, usd(13_400), lejos(), cond),
  );

  console.log("— por encima del tope: el agente propone y el proveedor firma");
  // US$ 20.000 = 74.000 kg, por encima del tope de 50.000
  const grande = [b, SOYA, usd(20_000), lejos(), cond];
  await rechaza("agente abre 74 t solo", () => agente.abrirPromesa.staticCall(...grande));
  const q0: bigint = await proveedor.totalPropuestas();
  await enviar(agente, "proponer", [agente.interface.encodeFunctionData("abrirPromesa", grande)]);
  await rechaza("el agente aprueba su propuesta", () => agente.aprobar.staticCall(q0));
  await enviar(proveedor, "aprobar", [q0]);
  const p2 = n0 + 1n;
  igual("promesa 2 pendiente (kg)", await proveedor.pendienteDe(p2), 74_000n);

  console.log("— fijación de precio de 4 t de la promesa 1");
  const reservado0: bigint = await proveedor.reservadoUsd(dirComprador);
  const granoComprador0: bigint = await proveedor.saldoGrano(dirComprador, SOYA);
  await enviar(agente, "fijarPrecio", [p1, 4_000]);
  igual("reservado del comprador", (await proveedor.reservadoUsd(dirComprador)) - reservado0, usd(1200));
  igual("libre del comprador", await proveedor.saldoUsd(dirComprador), fondo0 - usd(1200));

  console.log("— cesión: una promesa corta que el agente vende al fondo");
  await enviar(agente, "abrirPromesa", [b, SOYA, usd(1000), lejos(), cond]);
  const p3 = n0 + 2n;
  igual("promesa 3 pendiente (kg)", await proveedor.pendienteDe(p3), 3_700n);
  const cotiza: bigint = await proveedor.cotizarCesion(p3);
  // 3.700 kg × 300 = 1.110; descuento 12% anual × 90 días ≈ 2,96%
  igual("cotización entre 1.070 y 1.085", cotiza > usd(1070) && cotiza < usd(1085), true);
  await enviar(agente, "cederPromesa", [p3]);
  igual("caja del proveedor sube", (await proveedor.saldoUsd(dirProveedor)) - caja0, cotiza);
  igual("tenedor es el comprador", ((await proveedor.verPromesa(p3))[0].tenedor as string) === dirComprador, true);
  await rechaza("ceder una promesa con precio fijado", () => agente.cederPromesa.staticCall(p1));
  // The cap counts what the agent did for a client over a day: 3,7 t + 47 t passes 50 t.
  await rechaza("partir un crédito para evitar el tope", () =>
    agente.abrirPromesa.staticCall(b, SOYA, usd(12_700), lejos(), cond),
  );
  await rechaza("el agente sube el precio 33% de golpe", () => agente.publicarPrecio.staticCall(SOYA, usd(400)));

  console.log("— pago parcial: promesa que vence en segundos, entrega de 85%");
  await enviar(agente, "fijarCliente", [a, 200_000]);
  const vence = ahora() + 45;
  await enviar(agente, "abrirPromesa", [a, SOYA, usd(1000), vence, cond]);
  const p4 = n0 + 3n;
  await rechaza("entrega de alguien que no es silo", () => agente.registrarEntrega.staticCall(a, SOYA, 1000));

  const supply = async () => {
    const r = await fetch(`${MIRROR}/api/v1/tokens/${d.tokens.soya.id}`);
    return BigInt(((await r.json()) as { total_supply: string }).total_supply);
  };
  const emitido0 = await supply();
  const grano0: bigint = await proveedor.saldoGrano(dirProveedor, SOYA);
  const cajaAntes: bigint = await proveedor.saldoUsd(dirProveedor);

  // El cliente A debe 11.100 (p1) + 3.700 (p4). Entrega 11.100 + 3.145 (85% de p4).
  await enviar(silo, "registrarEntrega", [a, SOYA, 14_245]);
  igual("promesa 1 saldada", (await proveedor.verPromesa(p1))[0].estado, 1n);
  igual("promesa 4 pendiente (kg)", await proveedor.pendienteDe(p4), 555n);
  igual("fijación cobrada en dólares", (await proveedor.saldoUsd(dirProveedor)) - cajaAntes, usd(1200));
  igual("grano fijado va al comprador", (await proveedor.saldoGrano(dirComprador, SOYA)) - granoComprador0, 4_000n);
  igual("resto del grano al proveedor", (await proveedor.saldoGrano(dirProveedor, SOYA)) - grano0, 10_245n);
  igual("reservado liberado", await proveedor.reservadoUsd(dirComprador), reservado0);

  await rechaza("resolver antes del vencimiento", () => agente.resolver.staticCall(p4));
  const espera = vence - ahora() + 8;
  if (espera > 0) {
    console.log(`  (espero ${espera} s al vencimiento)`);
    await new Promise((ok) => setTimeout(ok, espera * 1000));
  }
  await enviar(agente, "resolver", [p4]);
  const p5 = n0 + 4n;
  igual("promesa 4 arrastrada", (await proveedor.verPromesa(p4))[0].estado, 2n);
  // 555 kg con 5% de recargo temprano = 582 kg
  igual("saldo arrastrado con 5% (kg)", await proveedor.pendienteDe(p5), 582n);
  igual("cliente sigue con crédito", (await proveedor.clientes(a)).bloqueado, false);
  await enviar(agente, "abrirPromesa", [a, SOYA, usd(500), lejos(), cond]);
  console.log("ok   crédito nuevo con saldo arrastrado");

  console.log("— canje, retiro de tokens y retiro de grano");
  const cajaCanje: bigint = await proveedor.saldoUsd(dirProveedor);
  await enviar(agente, "canjear", [dirProveedor, SOYA, 5_000]);
  igual("canje de 5 t a 300", (await proveedor.saldoUsd(dirProveedor)) - cajaCanje, usd(1500));
  await enviar(proveedor, "retirarTokens", [SOYA, 2_000]);
  await enviar(proveedor, "retirarUsd", [usd(1000)]);
  await enviar(comprador, "retirarGrano", [SOYA, 3_000]);

  await new Promise((ok) => setTimeout(ok, 6000));
  igual("tokens emitidos menos quemados (kg)", (await supply()) - emitido0, 14_245n - 3_000n);
  const saldos = (await (await fetch(`${MIRROR}/api/v1/accounts/${d.cuentas.proveedor.id}/tokens?limit=100`)).json()) as {
    tokens: { token_id: string; balance: number }[];
  };
  const tiene = (id: string) => BigInt(saldos.tokens.find((t) => t.token_id === id)?.balance ?? 0);
  igual("el proveedor recibió tokens de soya", tiene(d.tokens.soya.id) >= 2_000n, true);
  igual("el proveedor recibió dólares", tiene(d.tokens.dolar.id) >= usd(1000), true);

  console.log(fallos === 0 ? "\nTodo pasó." : `\n${fallos} comprobaciones fallaron.`);
  console.log("— pago en efectivo");
  {
    const e = ethers.id(`escenario-e-${sufijo}`);
    await enviar(proveedor, "fijarCliente", [e, 50_000]);
    await enviar(proveedor, "abrirPromesa", [e, SOYA, usd(3000), lejos(), cond]);
    const pe = (await proveedor.totalPromesas()) - 1n;
    const debe: bigint = await proveedor.pendienteDe(pe);
    igual("crédito para pagar en efectivo (kg)", debe, 11_100n);
    const supply0 = await proveedor.saldoGrano(dirProveedor, SOYA);
    await rechaza("pago en efectivo anotado por el agente", () => agente.registrarPago.staticCall(pe, usd(300)));
    await enviar(proveedor, "registrarPago", [pe, usd(900)]);
    igual("US$ 900 en efectivo cuentan 3.000 kg", await proveedor.pendienteDe(pe), 8_100n);
    igual("el efectivo no crea grano", await proveedor.saldoGrano(dirProveedor, SOYA), supply0);
    const [kgEf, usdEf] = await proveedor.verPagos();
    igual("efectivo registrado (kg)", kgEf[Number(pe)], 3_000n);
    igual("efectivo registrado (usd)", usdEf[Number(pe)], usd(900));
    await enviar(proveedor, "registrarPago", [pe, usd(9000)]);
    igual("pagar de más salda y no pasa de lo debido", (await proveedor.verPromesa(pe))[0].estado, 1n);
    igual("efectivo total registrado (usd)", (await proveedor.verPagos())[1][Number(pe)], usd(3330));
    await rechaza("pago sobre un crédito ya saldado", () => proveedor.registrarPago.staticCall(pe, usd(10)));
    await rechaza("pago sobre un crédito cedido", () => proveedor.registrarPago.staticCall(p3, usd(10)));
  }

  if (fallos) process.exit(1);
}

async function estado() {
  const { leerEstado } = await import("../src/lib/chain/lectura");
  console.log(JSON.stringify(await leerEstado(), null, 2));
}

/**
 * The supplier's book before the agent starts: clients, open credits, a
 * funded buyers' fund and one short credit, partly delivered, about to fall
 * due. Run once on a fresh contract. Amounts are invented.
 */
async function sembrar() {
  const { sembrar: cargar } = await import("../src/agent/mesa");
  const { MESA_MUESTRA } = await import("../src/lib/chain/lectura");
  await cargar(MESA_MUESTRA, cartera("HEDERA_PRIVATE_KEY"), Number(process.argv[3] ?? 600), console.log);
}

const comandos: Record<string, () => Promise<void>> = { compilar, cuentas, registro, desplegar, mesa, escenario, estado, sembrar };
const comando = comandos[process.argv[2] ?? ""];
if (!comando) {
  console.log(`Uso: npx tsx scripts/hedera.mts <${Object.keys(comandos).join("|")}>`);
  process.exit(1);
}
await comando();
