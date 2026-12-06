/**
 * Reads the Trueque contract on Hedera testnet. Server side only.
 *
 * Everything the app shows about credit comes from here: no sample data.
 */
import { Contract, Interface, JsonRpcProvider } from "ethers";
import { clienteDeHash } from "../clientes";
import abi from "./trueque.abi.json";
import abiMesas from "./mesas.abi.json";
import despliegue from "./deployment.json";
import {
  GRANO_DE_ID,
  type ClienteChain,
  type Condiciones,
  type EstadoChain,
  type EstadoPromesaChain,
  type Grano,
  type PromesaChain,
  type PropuestaChain,
} from "./types";

export { abi, despliegue };

export const RPC = process.env.HEDERA_RPC_URL ?? "https://testnet.hashio.io/api";
export const MIRROR = process.env.HEDERA_MIRROR_URL ?? "https://testnet.mirrornode.hedera.com";

export const proveedorRpc = () =>
  new JsonRpcProvider(RPC, { chainId: despliegue.chainId, name: "hedera-testnet" }, { staticNetwork: true });

export const interfaz = new Interface(abi);

/**
 * A supplier's desk: its own contract and its own topic of decisions.
 * `MESA_MUESTRA` is the one the project deployed for show; every other desk
 * is found in the registry by the supplier's wallet.
 */
export interface Mesa {
  proveedor: string;
  trueque: string;
  tema: string | null;
}

export const MESA_MUESTRA: Mesa = {
  proveedor: despliegue.cuentas.proveedor.evm,
  trueque: despliegue.trueque,
  tema: despliegue.tema ?? null,
};

/** Read-only contract of a desk. Pass a signer to send transactions. */
export const contrato = (
  runner: ConstructorParameters<typeof Contract>[2] = proveedorRpc(),
  direccion: string = despliegue.trueque,
) => new Contract(direccion, abi, runner);

/** The registry of desks, which is also the treasury of the shared tokens. */
export const registro = (runner: ConstructorParameters<typeof Contract>[2] = proveedorRpc()) =>
  new Contract(despliegue.registro, abiMesas, runner);

const conocidas = new Map<string, Mesa>();

/** The desk of a supplier's wallet, or null when it has none yet. */
export async function mesaDe(cuenta: string): Promise<Mesa | null> {
  const clave = cuenta.toLowerCase();
  const sabida = conocidas.get(clave);
  if (sabida) return sabida;
  const [trueque, tema] = (await registro().de(cuenta)) as [string, bigint];
  if (/^0x0{40}$/.test(trueque)) return null;
  const mesa: Mesa = { proveedor: cuenta, trueque, tema: tema > 0n ? `0.0.${tema}` : null };
  conocidas.set(clave, mesa);
  return mesa;
}

/** Forgets what is remembered about a wallet's desk (after creating one). */
export const olvidarMesa = (cuenta: string) => conocidas.delete(cuenta.toLowerCase());

const ids = new Map<string, string>();

/** Hedera id (0.0.N) of an account or contract address; the address itself if the mirror node does not know it. */
async function idDe(direccion: string, tipo: "accounts" | "contracts"): Promise<string> {
  const sabido = ids.get(direccion);
  if (sabido) return sabido;
  try {
    const r = await fetch(`${MIRROR}/api/v1/${tipo}/${direccion}`, { cache: "no-store" });
    if (r.ok) {
      const j = (await r.json()) as { account?: string; contract_id?: string };
      const id = j.account ?? j.contract_id;
      if (id) {
        ids.set(direccion, id);
        return id;
      }
    }
  } catch {
    // fall through
  }
  return direccion;
}

// ---- unit conversions: the contract works in kg, micro-dollars and basis points

export const aKg = (toneladas: number) => BigInt(Math.round(toneladas * 1000));
export const aMicroUsd = (usd: number) => BigInt(Math.round(usd * 1e6));
export const aBps = (fraccion: number) => Math.round(fraccion * 10_000);
export const deKg = (kg: bigint) => Number(kg) / 1000;
export const deMicroUsd = (usd: bigint) => Number(usd) / 1e6;
export const deBps = (bps: bigint | number) => Number(bps) / 10_000;
const fecha = (segundos: bigint) => new Date(Number(segundos) * 1000).toISOString();

/** Terms in the shape `abrirPromesa` expects. */
export const condicionesChain = (c: Condiciones) => ({
  margenBps: aBps(c.margen),
  recargoTempranoBps: aBps(c.recargoTemprano),
  diasTemprano: c.diasTemprano,
  recargoTardioBps: aBps(c.recargoTardio),
  umbralBps: aBps(c.umbral),
});

const ESTADOS: EstadoPromesaChain[] = ["vigente", "saldada", "arrastrada", "incumplida"];
const ESTADOS_PROPUESTA = ["pendiente", "aprobada", "rechazada"] as const;
const mismo = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

function condiciones(c: {
  margenBps: bigint;
  recargoTempranoBps: bigint;
  diasTemprano: bigint;
  recargoTardioBps: bigint;
  umbralBps: bigint;
}): Condiciones {
  return {
    margen: deBps(c.margenBps),
    recargoTemprano: deBps(c.recargoTempranoBps),
    diasTemprano: Number(c.diasTemprano),
    recargoTardio: deBps(c.recargoTardioBps),
    umbral: deBps(c.umbralBps),
  };
}

function propuesta(id: number, llamada: string, estado: bigint, creada: bigint): PropuestaChain {
  let tx: ReturnType<typeof interfaz.parseTransaction> = null;
  try {
    tx = interfaz.parseTransaction({ data: llamada });
  } catch {
    // A proposal that cannot be decoded is shown without detail rather than breaking the read.
  }
  const funcion = (tx?.name ?? "desconocida") as PropuestaChain["funcion"];
  const a = tx?.args;
  let detalle: PropuestaChain["detalle"] = {};
  if (a && funcion === "abrirPromesa") {
    const c = condiciones(a[4]);
    detalle = {
      cliente: clienteDeHash(a[0])?.id ?? a[0],
      grano: GRANO_DE_ID[Number(a[1])],
      montoUsd: deMicroUsd(a[2]),
      vence: fecha(a[3]),
      ...c,
    };
  } else if (a && funcion === "cederPromesa") {
    detalle = { promesa: Number(a[0]) };
  } else if (a && funcion === "canjear") {
    detalle = { grano: GRANO_DE_ID[Number(a[1])], toneladas: deKg(a[2]) };
  } else if (a && funcion === "fijarPrecio") {
    detalle = { promesa: Number(a[0]), toneladas: deKg(a[1]) };
  }
  return { id, estado: ESTADOS_PROPUESTA[Number(estado)], fecha: fecha(creada), funcion, detalle };
}

/** The whole book of a desk in one call. */
export async function leerEstado(mesa: Mesa = MESA_MUESTRA): Promise<EstadoChain> {
  const c = contrato(proveedorRpc(), mesa.trueque);
  const prov = mesa.proveedor;
  const propia = mesa.trueque === despliegue.trueque;
  const [idContrato, idProveedor] = propia
    ? [despliegue.truequeId, despliegue.cuentas.proveedor.id]
    : await Promise.all([idDe(mesa.trueque, "contracts"), idDe(prov, "accounts")]);
  const granos: Grano[] = ["soya", "maiz", "trigo"];

  const [vistaPromesas, vistaClientes, vistaFondo, vistaPropuestas, tope, descuento, dias, caja, ...resto] =
    await Promise.all([
      c.verPromesas(),
      c.verClientes(),
      c.verFondo(),
      c.verPropuestas(),
      c.topeAgenteKg(),
      c.descuentoAnualBps(),
      c.diasArrastre(),
      c.saldoUsd(prov),
      ...granos.map((_, g) => c.precio(g)),
      ...granos.map((_, g) => c.saldoGrano(prov, g)),
    ]);
  const precios = resto.slice(0, 3);
  const granoProveedor = resto.slice(3, 6);

  const [lista, adeudado, pendiente] = vistaPromesas;
  // Desks opened before cash payments existed do not have this view.
  const pagos: [bigint[], bigint[]] | null = await c.verPagos().catch(() => null);
  const [efectivoKg, efectivoUsd] = pagos ?? [[], []];
  const todasFijaciones = await Promise.all(
    lista.map((p: { fijadoKg: bigint }, i: number) => (p.fijadoKg > 0n ? c.verFijaciones(i) : [])),
  );
  const ahora = Date.now() / 1000;

  const promesas: PromesaChain[] = lista.map((p: Record<string, never>, i: number): PromesaChain => {
    const q = p as unknown as {
      cliente: string;
      tenedor: string;
      grano: bigint;
      estado: bigint;
      arrastres: bigint;
      baseKg: bigint;
      entregadoKg: bigint;
      fijadoKg: bigint;
      montoUsd: bigint;
      vence: bigint;
      limiteTemprano: bigint;
      origen: bigint;
      cond: Parameters<typeof condiciones>[0];
    };
    const estado = ESTADOS[Number(q.estado)];
    return {
      id: i,
      clienteHash: q.cliente,
      cliente: clienteDeHash(q.cliente)?.id ?? null,
      tenedor: q.tenedor,
      cedida: !mismo(q.tenedor, prov),
      grano: GRANO_DE_ID[Number(q.grano)],
      estado,
      arrastres: Number(q.arrastres),
      origen: Number(q.origen),
      baseToneladas: deKg(q.baseKg),
      adeudadoToneladas: deKg(adeudado[i]),
      entregadoToneladas: deKg(q.entregadoKg),
      efectivoToneladas: deKg(efectivoKg[i] ?? 0n),
      efectivoUsd: deMicroUsd(efectivoUsd[i] ?? 0n),
      pendienteToneladas: deKg(pendiente[i]),
      fijadoToneladas: deKg(q.fijadoKg),
      montoUsd: deMicroUsd(q.montoUsd),
      vence: fecha(q.vence),
      vencida: estado === "vigente" && Number(q.vence) < ahora,
      limiteTemprano: q.limiteTemprano > 0n ? fecha(q.limiteTemprano) : null,
      condiciones: condiciones(q.cond),
      fijaciones: (todasFijaciones[i] as { comprador: string; kg: bigint; precioUsd: bigint }[])
        .filter((f) => f.kg > 0n)
        .map((f) => ({ comprador: f.comprador, toneladas: deKg(f.kg), precio: deMicroUsd(f.precioUsd) })),
    };
  });

  const [ids, datos, abierto] = vistaClientes;
  const clientes: ClienteChain[] = ids.map((hash: string, i: number) => ({
    hash,
    cliente: clienteDeHash(hash)?.id ?? null,
    bloqueado: datos[i].bloqueado || datos[i].bloqueoManual,
    cumplidas: Number(datos[i].cumplidas),
    capacidadToneladas: deKg(datos[i].capacidadKg),
    abiertoToneladas: deKg(abierto[i]),
  }));

  const [cuentas, libre, reservado] = vistaFondo;
  const granoFondo = await Promise.all(
    cuentas.map((cuenta: string) => Promise.all(granos.map((_, g) => c.saldoGrano(cuenta, g)))),
  );
  const porGrano = (valores: bigint[]) =>
    Object.fromEntries(granos.map((g, i) => [g, deKg(valores[i])])) as Record<Grano, number>;

  return {
    leido: new Date().toISOString(),
    contrato: { evm: mesa.trueque, id: idContrato },
    tema: mesa.tema,
    admiteEfectivo: pagos !== null,
    tokens: despliegue.tokens as EstadoChain["tokens"],
    cuentas: { ...despliegue.cuentas, proveedor: { evm: prov, id: idProveedor } } as EstadoChain["cuentas"],
    parametros: {
      topeAgenteToneladas: deKg(tope),
      descuentoAnual: deBps(descuento),
      diasArrastre: Number(dias),
    },
    precios: Object.fromEntries(
      granos.map((g, i) => [
        g,
        precios[i].usd > 0n ? { usd: deMicroUsd(precios[i].usd), fecha: fecha(precios[i].fecha) } : null,
      ]),
    ) as EstadoChain["precios"],
    clientes,
    promesas,
    propuestas: vistaPropuestas.map((p: { llamada: string; estado: bigint; fecha: bigint }, i: number) =>
      propuesta(i, p.llamada, p.estado, p.fecha),
    ),
    proveedor: { cajaUsd: deMicroUsd(caja), grano: porGrano(granoProveedor) },
    fondo: cuentas.map((cuenta: string, i: number) => ({
      cuenta,
      libreUsd: deMicroUsd(libre[i]),
      reservadoUsd: deMicroUsd(reservado[i]),
      grano: porGrano(granoFondo[i]),
    })),
  };
}
