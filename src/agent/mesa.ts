/**
 * Opens a credit desk for a supplier's wallet: its own contract, its own
 * topic of decisions, and an opening book to work with. Server side only.
 *
 * The operator's key pays for it and loads the book, then gives up its hold
 * (`cerrarMontaje`): from there only the supplier's wallet and the agent,
 * inside its limits, can move anything.
 */
import { ContractFactory, Wallet, parseEther, type Contract } from "ethers";
import { AccountId, Client, PrivateKey, TopicCreateTransaction } from "@hiero-ledger/sdk";
import compilado from "../../contracts/out/Trueque.json";
import { hashCliente } from "../lib/clientes";
import { contrato, despliegue, olvidarMesa, proveedorRpc, registro, type Mesa } from "../lib/chain/lectura";
import { GRANO_ID } from "../lib/chain/types";
import { mercadoInicial, resumen } from "../lib/precios";
import type { Grano } from "../lib/types";
import { ErrorAgente, secreto } from "./config";

/** Below this the operator stops opening desks, so the ones that exist keep working. */
const RESERVA_HBAR = 30;
/** HBAR sent to a new supplier's wallet so it can sign. */
const GAS_PARA_PROVEEDOR = "3";

type Llamada = [contrato: Contract, metodo: string, args: unknown[]];

/**
 * Sends calls that do not depend on each other, all at once: gas is estimated
 * for each, they go out with consecutive nonces, and all are awaited.
 */
async function lote(firmante: Wallet, llamadas: Llamada[]) {
  const gases = await Promise.all(
    llamadas.map(async ([c, metodo, args]) => {
      try {
        return ((await c[metodo].estimateGas(...args)) * 13n) / 10n;
      } catch {
        return 1_500_000n;
      }
    }),
  );
  let nonce = await firmante.getNonce("pending");
  const enviadas = [];
  for (const [i, [c, metodo, args]] of llamadas.entries()) {
    enviadas.push({ metodo, tx: await c[metodo](...args, { gasLimit: gases[i], nonce: nonce++ }) });
  }
  for (const { metodo, tx } of enviadas) {
    const recibo = await tx.wait();
    if (recibo?.status !== 1) throw new ErrorAgente(`${metodo} falló al montar la mesa: ${tx.hash}`, 502);
  }
}

async function crearTema(): Promise<bigint> {
  const cliente = Client.forTestnet().setOperator(
    AccountId.fromString(secreto("HEDERA_ACCOUNT_ID")),
    PrivateKey.fromStringECDSA(secreto("HEDERA_PRIVATE_KEY").replace(/^0x/, "")),
  );
  try {
    // Only the agent can write; nobody can edit or delete the topic.
    const respuesta = await new TopicCreateTransaction()
      .setTopicMemo("AgroPlaza: decisiones del agente")
      .setSubmitKey(PrivateKey.fromStringECDSA(secreto("AGENT_PRIVATE_KEY").replace(/^0x/, "")).publicKey)
      .execute(cliente);
    const recibo = await respuesta.getReceipt(cliente);
    return BigInt(recibo.topicId!.num.toString());
  } finally {
    cliente.close();
  }
}

/** The opening book: reference prices, a buyers' fund, the directory, four open credits and some cash payments. */
export async function sembrar(mesa: Mesa, operador: Wallet, cortoSegundos = 900, decir: (texto: string) => void = () => {}) {
  const c = contrato(operador, mesa.trueque);
  const silo = contrato(new Wallet(secreto("SILO_PRIVATE_KEY"), proveedorRpc()), mesa.trueque);
  if ((await c.totalPromesas()) > 0n) throw new ErrorAgente("La mesa ya tiene créditos", 409);

  const usd = (n: number) => BigInt(Math.round(n * 1e6));
  const vence = (dias: number) => Math.floor(Date.now() / 1000) + Math.round(dias * 86400);
  const cond = { margenBps: 1100, recargoTempranoBps: 500, diasTemprano: 21, recargoTardioBps: 800, umbralBps: 8000 };

  // [client, capacity in tonnes, campaigns settled before this contract]
  const fichas: [string, number, number][] = [
    ["c-101", 150, 4],
    ["c-102", 320, 3],
    ["c-103", 80, 1],
    ["c-104", 600, 5],
    ["c-106", 120, 2],
    // In the book with no capacity yet: the agent sets it when they ask.
    ["c-105", 0, 0],
    ["c-107", 0, 2],
    ["c-108", 0, 1],
  ];
  await lote(operador, [
    ...resumen(mercadoInicial).map((p): Llamada => [c, "publicarPrecio", [GRANO_ID[p.grano], usd(p.precio)]]),
    [c, "fondearPrueba", [despliegue.cuentas.comprador.evm, usd(90_000)]],
    [c, "fijarSilo", [despliegue.cuentas.silo.evm, true]],
    ...fichas.map(([id, t]): Llamada => [c, "fijarCliente", [hashCliente(id), BigInt(t * 1000)]]),
  ]);
  decir("precios, fondo y directorio cargados");

  // [client, grain, amount in dollars, days to the due date]
  const creditos: [string, Grano, number, number][] = [
    ["c-102", "soya", 16_000, 75],
    ["c-106", "trigo", 7_000, 45],
    ["c-101", "soya", 9_000, 30],
    ["c-103", "maiz", 2_500, cortoSegundos / 86400],
  ];
  await lote(operador, [
    ...fichas.filter(([, , n]) => n > 0).map(([id, , n]): Llamada => [c, "fijarHistorial", [hashCliente(id), n]]),
    ...creditos.map(([id, g, monto, dias]): Llamada => [c, "abrirPromesa", [hashCliente(id), GRANO_ID[g], usd(monto), vence(dias), cond]]),
  ]);
  decir("cuatro créditos abiertos");

  // Two clients have paid in cash: one part of an open credit, one a small credit in full.
  await lote(operador, [[c, "abrirPromesa", [hashCliente("c-102"), GRANO_ID.soya, usd(2_000), vence(20), cond]]]);
  await lote(operador, [
    [c, "registrarPago", [2, usd(3_000)]],
    [c, "registrarPago", [creditos.length, usd(10_000)]],
  ]);
  decir("pagos en efectivo: c-101 abonó US$ 3.000; c-102 saldó un crédito de US$ 2.000");

  // The short credit gets 85% of its grain before the due date.
  const debido: bigint = await c.pendienteDe(creditos.length - 1);
  const entrega = (debido * 85n) / 100n;
  const tx = await silo.registrarEntrega(hashCliente("c-103"), GRANO_ID.maiz, entrega, { gasLimit: 1_500_000n });
  await tx.wait();
  decir(`entrega de c-103: ${Number(entrega) / 1000} t de ${Number(debido) / 1000} t; vence en ${cortoSegundos} s`);
}

export interface OpcionesMesa {
  /** Load the opening book. Default true. */
  libro?: boolean;
  /** Seconds until the short credit of the opening book falls due. */
  cortoSegundos?: number;
  decir?: (texto: string) => void;
}

/** Deploys, registers and loads a desk owned by `proveedor`. Replaces the one it had, if any. */
export async function crearMesa(proveedor: string, opciones: OpcionesMesa = {}): Promise<Mesa> {
  const decir = opciones.decir ?? (() => {});
  const rpc = proveedorRpc();
  const operador = new Wallet(secreto("HEDERA_PRIVATE_KEY"), rpc);
  const propio = proveedor.toLowerCase() === operador.address.toLowerCase();

  const saldo = Number(await rpc.getBalance(operador.address)) / 1e18;
  if (saldo < RESERVA_HBAR) {
    throw new ErrorAgente("No queda saldo de prueba para abrir más mesas. Mira la mesa de muestra.", 503);
  }

  const fabrica = new ContractFactory(compilado.abi, compilado.bytecode, operador);
  const desplegado = await fabrica.deploy(proveedor, despliegue.cuentas.agente.evm, despliegue.registro, { gasLimit: 6_000_000n });
  await desplegado.waitForDeployment();
  const trueque = await desplegado.getAddress();
  decir(`contrato ${trueque}`);

  const tema = await crearTema();
  const mesa: Mesa = { proveedor, trueque, tema: `0.0.${tema}` };
  decir(`tema ${mesa.tema}`);

  // Registered before the book is loaded: only a registered desk can mint.
  const alta = await registro(operador).registrar(proveedor, trueque, tema);
  await alta.wait();
  olvidarMesa(proveedor);

  if (opciones.libro !== false) await sembrar(mesa, operador, opciones.cortoSegundos, decir);
  else await lote(operador, [[contrato(operador, trueque), "fijarSilo", [despliegue.cuentas.silo.evm, true]]]);

  if (!propio) {
    const cierre = await contrato(operador, trueque).cerrarMontaje();
    await cierre.wait();
    if ((await rpc.getBalance(proveedor)) < parseEther("1")) {
      const envio = await operador.sendTransaction({ to: proveedor, value: parseEther(GAS_PARA_PROVEEDOR) });
      await envio.wait();
      decir(`${GAS_PARA_PROVEEDOR} HBAR de prueba enviados a la wallet`);
    }
  }
  return mesa;
}
