/**
 * The agent's tools: one per contract operation, written as Hedera Agent Kit
 * `BaseTool`s so the limits policy and the HCS hook run around every call.
 *
 * The kit has no generic contract-call tool on purpose, and neither do we:
 * the model can reach exactly these tools and nothing else. There is no
 * transfer, approval or free-form call.
 *
 * Each tool that acts sends the transaction with the agent's key, builds the
 * `Decision` that describes it, and returns it. The HCS hook (see
 * `politicas.ts`) writes it to the topic after the tool has run.
 */
import { BaseTool, TOOL_TYPE, type Context, type Plugin } from "@hashgraph/hedera-agent-kit";
import { z } from "zod";
import { getCliente, hashCliente } from "../lib/clientes";
import { aKg, aMicroUsd, condicionesChain, deMicroUsd, interfaz } from "../lib/chain/lectura";
import { GRANO_ID, type Condiciones, type Decision, type TipoDecision } from "../lib/chain/types";
import { enviar, evento, simular } from "./cadena";
import { ErrorPolitica, ErrorTxDesconocida } from "./config";
import { Sesion, kgDeCredito, precioVigente, sinNombres } from "./sesion";

export const NOMBRES = {
  PUBLICAR_PRECIO: "publicar_precio_tool",
  FIJAR_CAPACIDAD: "fijar_capacidad_tool",
  ABRIR_CREDITO: "abrir_credito_tool",
  RECHAZAR_CREDITO: "rechazar_credito_tool",
  FIJAR_PRECIO: "fijar_precio_futuro_tool",
  CEDER: "ceder_promesa_tool",
  CANJEAR: "canjear_grano_tool",
  RESOLVER: "resolver_promesa_tool",
  ESPERAR: "esperar_tool",
  COTIZAR_CESION: "cotizar_cesion_tool",
} as const;

/** Tools that send a contract transaction: they spend the run's budget. */
export const CON_TRANSACCION: string[] = [
  NOMBRES.PUBLICAR_PRECIO,
  NOMBRES.FIJAR_CAPACIDAD,
  NOMBRES.ABRIR_CREDITO,
  NOMBRES.FIJAR_PRECIO,
  NOMBRES.CEDER,
  NOMBRES.CANJEAR,
  NOMBRES.RESOLVER,
];

const grano = z.enum(["soya", "maiz", "trigo"]);
const motivo = z
  .string()
  .describe(
    "Por qué, para el dueño del negocio: una o dos frases llanas en español (máximo 220 caracteres), luego ' || ', luego lo mismo en inglés (máximo 220 caracteres). Sin nombres de clientes: usa su id (c-101).",
  );
const datos = z
  .record(z.string(), z.number())
  .optional()
  .describe("Cifras en las que se basó la decisión, nombre -> número. Pocas y claras.");

const TIPO_DE: Record<string, TipoDecision> = {
  [NOMBRES.PUBLICAR_PRECIO]: "precio",
  [NOMBRES.FIJAR_CAPACIDAD]: "capacidad",
  [NOMBRES.ABRIR_CREDITO]: "credito",
  [NOMBRES.RECHAZAR_CREDITO]: "credito",
  [NOMBRES.FIJAR_PRECIO]: "fijar",
  [NOMBRES.CEDER]: "ceder",
  [NOMBRES.CANJEAR]: "canjear",
  [NOMBRES.RESOLVER]: "resolver",
  [NOMBRES.ESPERAR]: "esperar",
  [NOMBRES.COTIZAR_CESION]: "ceder",
};

const ACCION: Record<string, string> = {
  [NOMBRES.PUBLICAR_PRECIO]: "publicar un precio",
  [NOMBRES.FIJAR_CAPACIDAD]: "fijar una capacidad",
  [NOMBRES.ABRIR_CREDITO]: "abrir un crédito",
  [NOMBRES.FIJAR_PRECIO]: "fijar precio a futuro",
  [NOMBRES.CEDER]: "ceder una promesa",
  [NOMBRES.CANJEAR]: "canjear grano",
  [NOMBRES.RESOLVER]: "resolver una promesa",
};

/** The numbers of an attempted call, short, for the record. */
function resumen(p: Record<string, unknown>): string {
  const partes: string[] = [];
  if (typeof p.cliente === "string") partes.push(p.cliente);
  if (typeof p.promesa === "number") partes.push(`promesa ${p.promesa}`);
  if (typeof p.montoUsd === "number") partes.push(`${p.montoUsd} US$`);
  if (typeof p.toneladas === "number") partes.push(`${p.toneladas} t`);
  if (typeof p.usd === "number") partes.push(`${p.usd} US$/t`);
  if (typeof p.grano === "string") partes.push(p.grano);
  return partes.length ? ` (${partes.join(", ")})` : "";
}

type Resultado = { raw: Record<string, unknown>; humanMessage: string };

/** Numbers only, finite, few: the record has under 1,000 bytes. */
function limpiarDatos(...fuentes: (Record<string, number> | undefined)[]) {
  const salida: Record<string, number> = {};
  for (const f of fuentes) {
    for (const [k, v] of Object.entries(f ?? {})) {
      if (Number.isFinite(v) && Object.keys(salida).length < 8) salida[k.slice(0, 24)] = Math.round(v * 10_000) / 10_000;
    }
  }
  return Object.keys(salida).length ? salida : undefined;
}

function decision(
  base: Pick<Decision, "tipo" | "resultado"> & Partial<Decision>,
  texto: string,
  ...cifras: (Record<string, number> | undefined)[]
): Decision {
  // The agent writes its reason in Spanish and in English, split by "||".
  const [es, en] = texto.split("||").map((parte) => sinNombres(parte.trim()));
  return {
    v: 1,
    ...base,
    motivo: es.slice(0, 280),
    ...(en ? { motivoEn: en.slice(0, 280) } : {}),
    datos: limpiarDatos(...cifras),
    fecha: new Date().toISOString(),
  };
}

function exito(d: Decision, tx: string | undefined, humanMessage: string, extra: Record<string, unknown> = {}): Resultado {
  return { raw: { status: "SUCCESS", resultado: d.resultado, tx, decision: d, ...extra }, humanMessage };
}

abstract class Herramienta<P> extends BaseTool<P, P> {
  abstract method: string;
  abstract name: string;
  abstract description: string;
  abstract parameters: z.ZodObject<any, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

  constructor(protected readonly s: Sesion) {
    super();
  }

  /** One tool at a time: the model may ask for several at once, the chain cannot take them in parallel. */
  async execute(client: Parameters<BaseTool["execute"]>[0], context: Context, params: P) {
    return this.s.serializar(() => super.execute(client, context, params));
  }

  async normalizeParams(params: P) {
    this.params = params as Record<string, unknown>;
    return params;
  }

  async shouldSecondaryAction() {
    return false;
  }

  async secondaryAction(resultado: unknown) {
    return resultado;
  }

  /** Parameters of the call in progress, for the record if it is blocked or its outcome is unknown. */
  protected params: Record<string, unknown> = {};

  /** A refused or failed call goes back to the model as text, so it can adjust or give up. */
  async handleError(error: unknown) {
    if (error instanceof ErrorPolitica) {
      if (!error.silenciosa) await this.registrarBloqueo(error);
      return { raw: { status: "ERROR", error: error.message }, humanMessage: `No se hizo nada: ${error.message}` };
    }
    if (error instanceof ErrorTxDesconocida) {
      this.s.detenida = true;
      const p = this.params;
      await this.s.registrar(
        decision(
          { tipo: TIPO_DE[this.method], resultado: "espera", tx: error.hash, cliente: typeof p.cliente === "string" ? p.cliente : undefined, promesa: typeof p.promesa === "number" ? p.promesa : undefined },
          `Resultado desconocido: se envió ${ACCION[this.method] ?? this.method} (${error.hash}) y no se pudo confirmar si se aplicó. Se detiene la ejecución hasta revisarlo en la red.`,
        ),
      );
      const mensaje = `Se envió la transacción ${error.hash} pero no se pudo confirmar su resultado. NO sabemos si se aplicó. La ejecución se detiene: no llames más herramientas y responde con una frase.`;
      return { raw: { status: "ERROR", error: mensaje }, humanMessage: mensaje };
    }
    const e = error as { shortMessage?: string; message?: string };
    const mensaje = (e?.shortMessage ?? e?.message ?? "error desconocido").slice(0, 300);
    return { raw: { status: "ERROR", error: mensaje }, humanMessage: `Falló: ${mensaje}. Si era un envío, puede haberse aplicado: lee el estado antes de repetirlo.` };
  }

  /** Records a policy block on the topic, at most three per run. */
  private async registrarBloqueo(e: ErrorPolitica) {
    if (this.s.bloqueadasRegistradas >= 3) return;
    this.s.bloqueadasRegistradas++;
    const p = e.params;
    await this.s.registrar(
      decision(
        { tipo: TIPO_DE[e.metodo] ?? "esperar", resultado: "bloqueada", cliente: typeof p.cliente === "string" ? p.cliente : undefined, promesa: typeof p.promesa === "number" ? p.promesa : undefined },
        `Intentó ${ACCION[e.metodo] ?? e.metodo}${resumen(p)} y lo frenó un límite: ${e.message}`,
      ),
    );
  }

  /**
   * Sends a transaction. It counts against the run's budget the moment it is
   * sent, whatever happens next, and the book is re-read afterwards.
   */
  protected async tx(metodo: string, args: unknown[]) {
    this.s.txs++;
    try {
      return await enviar(this.s.contrato, metodo, args);
    } finally {
      try {
        await this.s.refrescar();
      } catch {
        // the next read will catch up
      }
    }
  }

  /** Stores a call for the supplier to sign. Used when the contract says the agent's cap is spent. */
  protected async proponer(funcion: "abrirPromesa" | "cederPromesa" | "canjear" | "fijarPrecio", args: unknown[]) {
    const llamada = interfaz.encodeFunctionData(funcion, args);
    await simular(this.s.contrato, "proponer", [llamada]);
    const { hash, recibo } = await this.tx("proponer", [llamada]);
    const id = Number(evento(recibo, "PropuestaCreada")?.args[0] ?? this.s.estado.propuestas.length - 1);
    return { hash, id };
  }
}

// ---------------------------------------------------------------------------

const parametrosPrecio = z.object({
  grano,
  usd: z.number().positive().describe("Precio de referencia en dólares por tonelada."),
  motivo,
  datos,
});

class PublicarPrecio extends Herramienta<z.infer<typeof parametrosPrecio>> {
  method = NOMBRES.PUBLICAR_PRECIO;
  name = "Publicar precio de referencia";
  description =
    "Publica en el contrato el precio de referencia de un grano (dólares por tonelada). Vale 7 días. Debe salir del cierre de Chicago menos el flete; la política rechaza lo que se aleje más de 3% de ese cálculo.";
  parameters = parametrosPrecio;
  toolType = TOOL_TYPE.TRANSACTION;

  async coreAction(p: z.infer<typeof parametrosPrecio>) {
    const args = [GRANO_ID[p.grano], aMicroUsd(p.usd)];
    await simular(this.s.contrato, "publicarPrecio", args);
    const { hash } = await this.tx("publicarPrecio", args);
    const d = decision({ tipo: "precio", resultado: "ejecuta", grano: p.grano, tx: hash }, p.motivo, { precioUsd: p.usd }, p.datos);
    return exito(d, hash, `Precio de ${p.grano} publicado: ${p.usd} US$/t.`);
  }
}

// ---------------------------------------------------------------------------

const parametrosCapacidad = z.object({
  cliente: z.string().describe("Id del cliente en el directorio, por ejemplo c-101."),
  capacidadToneladas: z
    .number()
    .positive()
    .describe("Máximo de grano que el cliente puede tener comprometido a la vez, en toneladas, contando lo que ya debe."),
  motivo,
  datos,
});

class FijarCapacidad extends Herramienta<z.infer<typeof parametrosCapacidad>> {
  method = NOMBRES.FIJAR_CAPACIDAD;
  name = "Fijar capacidad del cliente";
  description =
    "Registra al cliente en el contrato (si no estaba) y fija cuánto grano puede tener comprometido en total. Hace falta antes de abrirle una promesa. No puede pasar de la mitad de la cosecha esperada.";
  parameters = parametrosCapacidad;
  toolType = TOOL_TYPE.TRANSACTION;

  async coreAction(p: z.infer<typeof parametrosCapacidad>) {
    const ficha = getCliente(p.cliente)!;
    const args = [hashCliente(p.cliente), aKg(p.capacidadToneladas)];
    await simular(this.s.contrato, "fijarCliente", args);
    const { hash } = await this.tx("fijarCliente", args);
    const d = decision(
      { tipo: "capacidad", resultado: "ejecuta", cliente: p.cliente, grano: ficha.grano, toneladas: p.capacidadToneladas, tx: hash },
      p.motivo,
      p.datos,
    );
    return exito(d, hash, `Capacidad de ${p.cliente} fijada en ${p.capacidadToneladas} t.`);
  }
}

// ---------------------------------------------------------------------------

const parametrosCredito = z.object({
  cliente: z.string().describe("Id del cliente de la solicitud."),
  montoUsd: z.number().positive().describe("Dólares que se conceden. Pueden ser menos que lo pedido; nunca más."),
  plazoDias: z.number().positive().describe("Días hasta el vencimiento. Dentro de los límites del proveedor."),
  margen: z.number().describe("Margen sobre el grano prometido, entre 0.05 y 0.15."),
  recargoTemprano: z.number().describe("Recargo sobre el faltante arrastrado si se salda en la ventana temprana, 0 a 0.10."),
  diasTemprano: z.number().int().describe("Días después del vencimiento que dura la ventana temprana, 0 a 90."),
  recargoTardio: z.number().describe("Recargo después de la ventana, 0 a 0.10, nunca menor que el temprano."),
  umbral: z.number().describe("Parte entregada al vencimiento que mantiene abierta la línea, entre 0.70 y 0.90."),
  motivo,
  datos,
});

class AbrirCredito extends Herramienta<z.infer<typeof parametrosCredito>> {
  method = NOMBRES.ABRIR_CREDITO;
  name = "Abrir crédito";
  description =
    "Abre una promesa de cosecha para el cliente de la solicitud con las condiciones elegidas. El grano a entregar queda fijado ahora: monto / precio de referencia x (1 + margen). Hace falta que el cliente esté en el contrato y que el precio del grano esté vigente. Si el grano supera el tope del agente, no se ejecuta: queda como propuesta para la firma del proveedor.";
  parameters = parametrosCredito;
  toolType = TOOL_TYPE.TRANSACTION;

  async coreAction(p: z.infer<typeof parametrosCredito>) {
    const ficha = getCliente(p.cliente)!;
    const cond: Condiciones = {
      margen: p.margen,
      recargoTemprano: p.recargoTemprano,
      diasTemprano: p.diasTemprano,
      recargoTardio: p.recargoTardio,
      umbral: p.umbral,
    };
    const kg = kgDeCredito(this.s.estado, ficha.grano, p.montoUsd, p.margen);
    const vence = Math.floor(Date.now() / 1000 + p.plazoDias * 86_400);
    const args = [hashCliente(p.cliente), GRANO_ID[ficha.grano], aMicroUsd(p.montoUsd), vence, condicionesChain(cond)];
    const pedido = this.s.solicitud?.montoUsd ?? p.montoUsd;
    const cifras = { solicitadoUsd: pedido, montoUsd: p.montoUsd, plazoDias: p.plazoDias, granoKg: kg };
    const base = { tipo: "credito" as const, cliente: p.cliente, grano: ficha.grano, montoUsd: p.montoUsd, toneladas: kg / 1000, condiciones: cond };

    // The contract counts what the agent has done today for this client: let it say whether this one needs a signature.
    const modo = kg > this.s.topeKg ? "proponer" : await simular(this.s.contrato, "abrirPromesa", args);
    if (modo === "proponer") {
      const { hash, id } = await this.proponer("abrirPromesa", args);
      const d = decision({ ...base, resultado: "pide-firma", propuesta: id, tx: hash }, p.motivo, cifras, p.datos);
      return exito(d, hash, `Supera el tope del agente (${kg / 1000} t): propuesta ${id} a la espera de la firma del proveedor.`, { propuesta: id });
    }

    const { hash, recibo } = await this.tx("abrirPromesa", args);
    const promesa = Number(evento(recibo, "PromesaAbierta")?.args[0] ?? this.s.estado.promesas.length - 1);
    const resultado = p.montoUsd < pedido ? "recorta" : "ejecuta";
    const d = decision({ ...base, resultado, promesa, tx: hash }, p.motivo, cifras, p.datos);
    return exito(d, hash, `Promesa ${promesa} abierta por ${p.montoUsd} US$ (${kg / 1000} t).`, { promesa });
  }
}

// ---------------------------------------------------------------------------

const parametrosRechazo = z.object({
  cliente: z.string().describe("Id del cliente de la solicitud."),
  motivo,
  datos,
});

class RechazarCredito extends Herramienta<z.infer<typeof parametrosRechazo>> {
  method = NOMBRES.RECHAZAR_CREDITO;
  name = "Rechazar crédito";
  description = "Niega el crédito pedido. No envía ninguna transacción; la decisión y su motivo quedan en el registro.";
  parameters = parametrosRechazo;

  async coreAction(p: z.infer<typeof parametrosRechazo>) {
    const ficha = getCliente(p.cliente);
    const d = decision(
      { tipo: "credito", resultado: "rechaza", cliente: p.cliente, grano: ficha?.grano, montoUsd: this.s.solicitud?.montoUsd },
      p.motivo,
      p.datos,
    );
    return exito(d, undefined, `Crédito rechazado a ${p.cliente}.`);
  }
}

// ---------------------------------------------------------------------------

const parametrosFijar = z.object({
  promesa: z.number().int().describe("Id de la promesa."),
  toneladas: z.number().positive().describe("Toneladas que se venden a futuro al precio de hoy."),
  motivo,
  datos,
});

class FijarPrecioFuturo extends Herramienta<z.infer<typeof parametrosFijar>> {
  method = NOMBRES.FIJAR_PRECIO;
  name = "Fijar precio a futuro";
  description =
    "Vende a un comprador del fondo parte de una promesa, al precio de referencia de hoy. Sus dólares se reservan y, al llegar el grano, el proveedor cobra en dólares. Máximo la mitad de lo pendiente de la promesa.";
  parameters = parametrosFijar;
  toolType = TOOL_TYPE.TRANSACTION;

  async coreAction(p: z.infer<typeof parametrosFijar>) {
    const promesa = this.s.estado.promesas[p.promesa];
    const args = [p.promesa, aKg(p.toneladas)];
    const base = { tipo: "fijar" as const, cliente: promesa.cliente ?? undefined, promesa: p.promesa, grano: promesa.grano, toneladas: p.toneladas };
    const cifras = { pendienteT: promesa.pendienteToneladas };
    if ((await simular(this.s.contrato, "fijarPrecio", args)) === "proponer") {
      const { hash, id } = await this.proponer("fijarPrecio", args);
      const d = decision({ ...base, resultado: "pide-firma", propuesta: id, tx: hash }, p.motivo, cifras, p.datos);
      return exito(d, hash, `El tope del agente se agotó: propuesta ${id} a la espera de la firma.`, { propuesta: id });
    }
    const { hash } = await this.tx("fijarPrecio", args);
    const d = decision({ ...base, resultado: "ejecuta", tx: hash }, p.motivo, cifras, p.datos);
    return exito(d, hash, `${p.toneladas} t de la promesa ${p.promesa} con precio fijado.`);
  }
}

// ---------------------------------------------------------------------------

const parametrosCesion = z.object({ promesa: z.number().int().describe("Id de la promesa.") });

class CotizarCesion extends Herramienta<z.infer<typeof parametrosCesion>> {
  method = NOMBRES.COTIZAR_CESION;
  name = "Cotizar cesión";
  description =
    "Consulta, sin enviar nada, cuántos dólares pagaría hoy el fondo por la promesa y el descuento que cobra. Úsala antes de ceder.";
  parameters = parametrosCesion;
  toolType = TOOL_TYPE.QUERY;

  async coreAction(p: z.infer<typeof parametrosCesion>) {
    const q = await cotizar(this.s, p.promesa);
    return { raw: { status: "SUCCESS", ...q }, humanMessage: `Cotización: ${q.cotizadoUsd} US$ por ${q.valorUsd} US$ de grano (descuento ${q.descuentoPct}%).` };
  }
}

/** What the fund pays for a promise against what its grain is worth at the reference price. */
export async function cotizar(s: Sesion, id: number) {
  const promesa = s.estado.promesas[id];
  if (!promesa) throw new Error(`No existe la promesa ${id}`);
  const px = precioVigente(s.estado, promesa.grano);
  if (!px?.vigente) throw new Error(`El precio de ${promesa.grano} no está vigente: publícalo primero`);
  const cotizadoUsd = deMicroUsd((await s.contrato.cotizarCesion(id)) as bigint);
  const valorUsd = promesa.pendienteToneladas * px.usd;
  const descuento = valorUsd > 0 ? 1 - cotizadoUsd / valorUsd : 0;
  return {
    promesa: id,
    pendienteToneladas: promesa.pendienteToneladas,
    cotizadoUsd: Math.round(cotizadoUsd * 100) / 100,
    valorUsd: Math.round(valorUsd * 100) / 100,
    descuento,
    descuentoPct: Math.round(descuento * 1000) / 10,
  };
}

const parametrosCeder = z.object({
  promesa: z.number().int().describe("Id de la promesa, que el proveedor tenga y sin precio fijado."),
  motivo,
  datos,
});

class CederPromesa extends Herramienta<z.infer<typeof parametrosCeder>> {
  method = NOMBRES.CEDER;
  name = "Ceder promesa al fondo";
  description =
    "Vende la promesa entera al fondo a cambio de dólares hoy, al precio de referencia menos un descuento por los días que faltan. No sirve con precio fijado. Si el grano supera el tope del agente queda como propuesta para la firma del proveedor.";
  parameters = parametrosCeder;
  toolType = TOOL_TYPE.TRANSACTION;

  async coreAction(p: z.infer<typeof parametrosCeder>) {
    const promesa = this.s.estado.promesas[p.promesa];
    const q = await cotizar(this.s, p.promesa);
    const base = { tipo: "ceder" as const, cliente: promesa.cliente ?? undefined, promesa: p.promesa, grano: promesa.grano, toneladas: promesa.pendienteToneladas, montoUsd: q.cotizadoUsd };
    const cifras = { cotizadoUsd: q.cotizadoUsd, valorUsd: q.valorUsd, descuentoPct: q.descuentoPct };

    const modo = aKg(promesa.pendienteToneladas) > BigInt(this.s.topeKg) ? "proponer" : await simular(this.s.contrato, "cederPromesa", [p.promesa]);
    if (modo === "proponer") {
      const { hash, id } = await this.proponer("cederPromesa", [p.promesa]);
      const d = decision({ ...base, resultado: "pide-firma", propuesta: id, tx: hash }, p.motivo, cifras, p.datos);
      return exito(d, hash, `La promesa supera el tope: propuesta ${id} a la espera de la firma.`, { propuesta: id });
    }
    const { hash } = await this.tx("cederPromesa", [p.promesa]);
    const d = decision({ ...base, resultado: "ejecuta", tx: hash }, p.motivo, cifras, p.datos);
    return exito(d, hash, `Promesa ${p.promesa} cedida por ${q.cotizadoUsd} US$.`);
  }
}

// ---------------------------------------------------------------------------

const parametrosCanje = z.object({
  grano,
  toneladas: z.number().positive().describe("Toneladas de grano del proveedor dentro del contrato que se convierten en dólares."),
  motivo,
  datos,
});

class CanjearGrano extends Herramienta<z.infer<typeof parametrosCanje>> {
  method = NOMBRES.CANJEAR;
  name = "Canjear grano por dólares";
  description =
    "Convierte grano que el proveedor tiene en el contrato en dólares del fondo, al precio de referencia. Si supera el tope del agente queda como propuesta para la firma.";
  parameters = parametrosCanje;
  toolType = TOOL_TYPE.TRANSACTION;

  async coreAction(p: z.infer<typeof parametrosCanje>) {
    const titular = this.s.estado.cuentas.proveedor.evm;
    const args = [titular, GRANO_ID[p.grano], aKg(p.toneladas)];
    const px = precioVigente(this.s.estado, p.grano)?.usd ?? 0;
    const base = { tipo: "canjear" as const, grano: p.grano, toneladas: p.toneladas, montoUsd: Math.round(p.toneladas * px * 100) / 100 };

    const modo = aKg(p.toneladas) > BigInt(this.s.topeKg) ? "proponer" : await simular(this.s.contrato, "canjear", args);
    if (modo === "proponer") {
      const { hash, id } = await this.proponer("canjear", args);
      const d = decision({ ...base, resultado: "pide-firma", propuesta: id, tx: hash }, p.motivo, p.datos);
      return exito(d, hash, `El canje supera el tope: propuesta ${id} a la espera de la firma.`, { propuesta: id });
    }
    const { hash } = await this.tx("canjear", args);
    const d = decision({ ...base, resultado: "ejecuta", tx: hash }, p.motivo, p.datos);
    return exito(d, hash, `${p.toneladas} t de ${p.grano} canjeadas por dólares.`);
  }
}

// ---------------------------------------------------------------------------

const parametrosResolver = z.object({
  promesa: z.number().int().describe("Id de una promesa vencida."),
  motivo,
  datos,
});

class ResolverPromesa extends Herramienta<z.infer<typeof parametrosResolver>> {
  method = NOMBRES.RESOLVER;
  name = "Resolver promesa vencida";
  description =
    "Cierra una promesa vencida: si falta grano, el faltante pasa a una promesa de la campaña siguiente con el recargo pactado y, si el cliente entregó menos del umbral, su línea queda bloqueada.";
  parameters = parametrosResolver;
  toolType = TOOL_TYPE.TRANSACTION;

  async coreAction(p: z.infer<typeof parametrosResolver>) {
    const antes = this.s.estado.promesas[p.promesa];
    await simular(this.s.contrato, "resolver", [p.promesa]);
    const { hash } = await this.tx("resolver", [p.promesa]);
    const despues = this.s.estado.promesas[p.promesa];
    const bloqueado = this.s.estado.clientes.find((c) => c.hash === antes.clienteHash)?.bloqueado ?? false;
    const d = decision(
      { tipo: "resolver", resultado: "ejecuta", cliente: antes.cliente ?? undefined, promesa: p.promesa, grano: antes.grano, tx: hash },
      p.motivo,
      { pendienteT: antes.pendienteToneladas, entregadoT: antes.entregadoToneladas },
      p.datos,
    );
    return exito(d, hash, `Promesa ${p.promesa}: ${despues?.estado ?? "resuelta"}${bloqueado ? "; el cliente quedó bloqueado" : ""}.`);
  }
}

// ---------------------------------------------------------------------------

const parametrosEsperar = z.object({ motivo, datos, cliente: z.string().optional().describe("Id del cliente, si la espera es sobre uno.") });

class Esperar extends Herramienta<z.infer<typeof parametrosEsperar>> {
  method = NOMBRES.ESPERAR;
  name = "Esperar";
  description = "No hacer nada ahora. También es una decisión y queda registrada con su motivo.";
  parameters = parametrosEsperar;

  async coreAction(p: z.infer<typeof parametrosEsperar>) {
    const d = decision({ tipo: "esperar", resultado: "espera", cliente: p.cliente }, p.motivo, p.datos);
    return exito(d, undefined, "Decisión de esperar registrada.");
  }
}

// ---------------------------------------------------------------------------

/** The plugin the model gets: this list is the allowlist. */
export function pluginAgroplaza(s: Sesion): Plugin {
  return {
    name: "agroplaza-trueque",
    version: "1.0.0",
    description: "Operaciones del contrato de crédito del proveedor, acotadas por la política de límites.",
    tools: () => [
      new CotizarCesion(s),
      new PublicarPrecio(s),
      new FijarCapacidad(s),
      new AbrirCredito(s),
      new RechazarCredito(s),
      new FijarPrecioFuturo(s),
      new CederPromesa(s),
      new CanjearGrano(s),
      new ResolverPromesa(s),
      new Esperar(s),
    ],
  };
}
