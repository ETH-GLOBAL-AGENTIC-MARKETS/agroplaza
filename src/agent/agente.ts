/**
 * The agent: a Claude model that reads the book and chooses, inside limits
 * the code enforces. Two entry points, one per way the agent is woken:
 *
 *  - `solicitar`: a client asks for credit.
 *  - `revisar`: the periodic review of prices, locks, cessions, swaps and due dates.
 *
 * The model is driven through the Hedera Agent Kit's LangChain adapter. If it
 * fails, or ends without the decision the request needs, conservative rules
 * finish the job and the record says so.
 */
import { historialCliente } from "../lib/historial";
import { AgentMode } from "@hashgraph/hedera-agent-kit";
import { HederaLangchainToolkit } from "@hashgraph/hedera-agent-kit-langchain";
import { ChatAnthropic } from "@langchain/anthropic";
import { createAgent } from "langchain";
import { clientes, getCliente } from "../lib/clientes";
import { LIMITES, type Decision } from "../lib/chain/types";
import { despliegue, type Mesa } from "../lib/chain/lectura";
import { COMPROMETIBLE } from "../lib/agent";
import { objetivo, proveedor } from "../lib/proveedor";
import { granos } from "../lib/precios";
import { ErrorAgente, PRESUPUESTO, exclusivo, modeloNombre, modoDemo, secreto } from "./config";
import { NOMBRES, pluginAgroplaza } from "./herramientas";
import { PoliticaLimites, RegistroHcs } from "./politicas";
import { Sesion, cosechaEsperada, precioVigente, type Solicitud } from "./sesion";
import { tendencia } from "./mercado";

export interface Resultado {
  decisiones: Decision[];
  /** "modelo" when Claude decided everything, "respaldo" when the conservative rules had to step in. */
  modo: "modelo" | "respaldo";
  /** What the policy refused along the way. */
  bloqueos: string[];
  /** Why the conservative rules were used. */
  falloModelo?: string;
  /** Set when the run broke after some decisions were already made. */
  error?: string;
}

const SISTEMA = `Eres el agente de crédito de un proveedor de repuestos e insumos agrícolas en Santa Cruz, Bolivia. El proveedor vende a crédito contra la cosecha: el cliente promete grano (una promesa) y el contrato lo registra en Hedera. Tú decides quién recibe crédito, cuánto, con qué condiciones y cuándo convertir promesas en caja, y lo ejecutas con las herramientas. Cada decisión queda escrita en un registro público con tu motivo.

Objetivo del proveedor: ${objetivo}

Cómo decides:
- Razona con las cifras del contexto; no hay fórmula fija. Pesa el historial del cliente (campañas cumplidas, parciales, antigüedad, productor o contratista), cuánta cosecha ya está comprometida frente a su capacidad, el capital libre, el límite por cliente, el tiempo hasta la cosecha y la tendencia del precio.
- "comoHaPagadoEnEstaMesa" es lo que el contrato registra de cada cliente: créditos saldados, arrastrados o incumplidos, cuánto entregó en grano y cuánto pagó en efectivo, y qué parte de lo debido lleva cubierta. Pesa más que el historial declarado: quien viene pagando (en grano o en efectivo, da igual) merece más monto y mejores condiciones; quien tiene un saldo arrastrado o un crédito vencido, menos monto, más margen y un umbral más alto, o nada. Dilo en el motivo cuando haya pesado.
- Crédito: puedes conceder lo pedido, conceder menos o negarlo, y eliges tú las condiciones (margen, recargos, ventana temprana, umbral, plazo) dentro de los límites del contrato. Un cliente más riesgoso paga más margen y un umbral más alto; uno probado, menos. Si el capital libre no alcanza y hay demanda, puedes ceder antes una promesa al fondo, pero solo si lo que rinde el capital liberado (el margen bruto de una venta nueva) supera el descuento que cobra el fondo; cotiza antes de ceder.
- Reglas que no puedes cambiar (el sistema las hace cumplir): una deuda en el registro de deudas, o ningún resultado de él, significa sin crédito; no se abre crédito a un cliente bloqueado; no se pasa del capital ni del límite por cliente; todo va dentro de los límites del contrato; el precio de referencia debe estar vigente (menos de 7 días); el cliente debe existir en el contrato antes de abrirle una promesa (fijar capacidad). Si una herramienta te contesta que no, lee el motivo y ajusta o rechaza; no insistas con lo mismo.
- Solo se concede un crédito por solicitud, nunca más que lo pedido, y no se reparte en partes. El tope diario del agente cuenta lo que ya hizo hoy por cliente, grano o en total: si se agotó, la operación queda como propuesta para la firma (es normal).
- El contrato no deja mover un precio vigente más de 10% de una vez. Una promesa vencida no se cede ni se le fija precio: se resuelve. Si el contexto dice que el mercado no está en vivo, no publiques precios.
- Si una herramienta te contesta que el límite te frenó, eso queda anotado en el registro: no insistas.
- Por encima del tope del agente la operación queda como propuesta para la firma del proveedor: es normal, no la evites ni la partas para esquivarla.
- Esperar también es una decisión: si nada conviene, usa esperar con la razón.
- Cada herramienta que actúa pide un motivo. Lo lee el dueño del negocio, que no es técnico: una o dos frases completas en español llano, máximo 220 caracteres, y después de " || " lo mismo en inglés llano (el registro es público y lo leen en los dos idiomas); primero qué decidiste y después la razón que más pesó, con una o dos cifras como mucho. Sin abreviaturas, sin paréntesis, sin jerga ("media 90d", "cobertura", "ceder"): di "el precio está 3% bajo su promedio de tres meses", "vender el crédito al fondo", "asegurar el precio". Escribe "US$ 2.500" y "13 toneladas". Nunca nombres a un cliente: usa su id (c-101); la pantalla lo cambia por el nombre. Las cifras de detalle van en "datos", no en el motivo.
- Presupuesto: como máximo ${PRESUPUESTO.transacciones} transacciones y ${PRESUPUESTO.turnos} turnos por solicitud. Pide varias herramientas a la vez solo si no dependen una de otra. Termina cuando hayas decidido todo lo que corresponde y responde con una frase.`;

const redondear = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

/** The book, the market and the supplier's numbers, as the model reads them. No client names. */
function contextoModelo(s: Sesion) {
  const e = s.estado;
  const libro = s.libro;
  const limiteCliente = proveedor.capitalParaCredito * proveedor.concentracionMaxima;
  const abiertas = e.promesas.filter((p) => p.estado === "vigente");
  const relevantes = new Set([...(s.solicitud ? [s.solicitud.cliente] : []), ...abiertas.flatMap((p) => (p.cliente ? [p.cliente] : []))]);

  return {
    ahora: new Date().toISOString(),
    proveedor: {
      capitalParaCreditoUsd: proveedor.capitalParaCredito,
      concentracionMaxima: proveedor.concentracionMaxima,
      limitePorClienteUsd: limiteCliente,
      margenBrutoDeUnaVentaNueva: proveedor.margenBruto,
      plazoDiasMinimo: proveedor.plazoMinimoDias,
      plazoDiasMaximo: proveedor.plazoMaximoDias,
      cajaEnContratoUsd: redondear(e.proveedor.cajaUsd, 2),
      granoEnContratoToneladas: e.proveedor.grano,
    },
    mercadoEnVivo: s.mercado.vivo,
    capital: {
      expuestoUsd: libro.expuestoUsd,
      enFirmaUsd: libro.enFirmaUsd,
      libreUsd: libro.libreUsd,
      expuestoPorClienteUsd: libro.porCliente,
      expuestoEnPromesasFueraDelLibroUsd: libro.fueraDelLibroUsd,
    },
    contrato: { topeDelAgenteToneladas: e.parametros.topeAgenteToneladas, descuentoAnualDeCesion: e.parametros.descuentoAnual, limites: LIMITES },
    precios: granos.map((g) => ({
      grano: g,
      enContrato: precioVigente(e, g) ?? "sin precio publicado",
      mercado: tendencia(s.mercado, g),
    })),
    fondoCompradores: { libreUsd: redondear(e.fondo.reduce((n, f) => n + f.libreUsd, 0), 2), reservadoUsd: redondear(e.fondo.reduce((n, f) => n + f.reservadoUsd, 0), 2) },
    promesasAbiertas: abiertas.map((p) => ({
      id: p.id,
      cliente: p.cliente ?? "fuera del libro",
      grano: p.grano,
      cedida: p.cedida,
      arrastres: p.arrastres,
      vence: p.vence.slice(0, 10),
      vencida: p.vencida,
      pendienteToneladas: p.pendienteToneladas,
      fijadoToneladas: p.fijadoToneladas,
      montoUsd: p.montoUsd,
    })),
    clientes: clientes
      .filter((c) => relevantes.has(c.id))
      .map((c) => {
        const red = e.clientes.find((x) => x.cliente === c.id);
        return {
          id: c.id,
          tipo: c.tipo,
          grano: c.grano,
          hectareas: c.hectareas,
          campañasCumplidas: c.cumplidas,
          campañasParciales: c.parciales,
          añosComoCliente: c.antiguedad,
          registroDeDeudas: c.registroDeudas,
          nota: c.nota,
          cosechaEsperadaToneladas: redondear(cosechaEsperada(c)),
          capacidadMaximaToneladas: redondear(cosechaEsperada(c) * COMPROMETIBLE.techo),
          comoHaPagadoEnEstaMesa: historialCliente(e, c.id),
          enElContrato: red ? { capacidadToneladas: red.capacidadToneladas, abiertoToneladas: red.abiertoToneladas, bloqueado: red.bloqueado } : "no registrado",
        };
      }),
    solicitud: s.solicitud ?? null,
  };
}

async function correrModelo(s: Sesion, tarea: string) {
  const toolkit = toolkitDe(s);
  const agente = createAgent({
    model: new ChatAnthropic({ model: modeloNombre(), apiKey: secreto("ANTHROPIC_API_KEY"), maxTokens: 2000 }),
    tools: toolkit.getTools(),
    systemPrompt: SISTEMA,
  });
  const mensaje = `${tarea}\n\nContexto (JSON):\n${JSON.stringify(contextoModelo(s))}`;
  // A model turn is two graph steps (model, then tools): this bounds the turns.
  await agente.invoke({ messages: [{ role: "user", content: mensaje }] }, { recursionLimit: PRESUPUESTO.turnos * 2 + 1 });
  return toolkit;
}

// ---- conservative rules, used only when the model fails

type Api = ReturnType<HederaLangchainToolkit["getHederaAgentKitAPI"]>;

async function ejecutarHerramienta(api: Api, metodo: string, args: Record<string, unknown>) {
  const respuesta = JSON.parse(await api.run(metodo, args)) as { raw?: { status?: string; error?: string } };
  if (respuesta.raw?.status === "ERROR") throw new Error(respuesta.raw.error);
}

/** A credit request the model could not decide is refused: the fallback never lends. */
async function respaldoSolicitud(s: Sesion, api: Api, causa: string) {
  const sol = s.solicitud!;
  await ejecutarHerramienta(api, NOMBRES.RECHAZAR_CREDITO, {
    cliente: sol.cliente,
    motivo: `Modo conservador (${causa}): no se concede crédito sin una decisión válida del agente. Pedido: ${sol.montoUsd} US$ a ${sol.plazoDias} días.`,
    datos: { pedidoUsd: sol.montoUsd, plazoDias: sol.plazoDias },
  });
}

async function respaldoRevision(s: Sesion, api: Api, causa: string) {
  const prefijo = `Modo conservador (${causa}): `;
  let hecho = false;
  for (const g of s.mercado.vivo ? granos : []) {
    const px = precioVigente(s.estado, g);
    const ref = tendencia(s.mercado, g).referencia;
    if (!px?.vigente || Math.abs(px.usd - ref) / ref > 0.03) {
      // The contract moves a valid price at most 10% at a time: step toward the reference.
      const usd = px?.vigente ? Math.round(Math.min(Math.max(ref, px.usd * 0.95), px.usd * 1.05) * 10) / 10 : ref;
      try {
        await ejecutarHerramienta(api, NOMBRES.PUBLICAR_PRECIO, { grano: g, usd, motivo: prefijo + `precio de ${g} ${px ? "alejado o vencido" : "sin publicar"}; se publica ${usd} US$/t (referencia ${ref}).`, datos: px ? { previoUsd: px.usd } : {} });
        hecho = true;
        await s.refrescar();
      } catch {
        // A price that cannot be published must not stop what is due from being resolved.
      }
    }
  }
  for (const p of s.estado.promesas.filter((x) => x.vencida)) {
    await ejecutarHerramienta(api, NOMBRES.RESOLVER, { promesa: p.id, motivo: prefijo + `la promesa ${p.id} venció el ${p.vence.slice(0, 10)}; se resuelve.`, datos: {} });
    hecho = true;
  }
  if (!hecho) await ejecutarHerramienta(api, NOMBRES.ESPERAR, { motivo: prefijo + "precios vigentes y nada vencido: no se hace nada.", datos: {} });
}

// ---- entry points

async function ejecutar(
  s: Sesion,
  tarea: string,
  completa: (decisiones: Decision[]) => boolean,
  respaldo: (api: Api, causa: string) => Promise<void>,
): Promise<Resultado> {
  let falloModelo: string | undefined;
  let error: string | undefined;
  let respaldoUsado = false;
  let toolkit: HederaLangchainToolkit | undefined;
  try {
    toolkit = await correrModelo(s, tarea);
  } catch (e) {
    const x = e as { name?: string; message?: string };
    // Running out of turns is not a failure of the model, but it may leave the task unfinished.
    falloModelo = x?.name === "GraphRecursionError" ? "se agotaron los turnos" : `el modelo falló: ${(x?.message ?? "error").slice(0, 120)}`;
  }
  // After an unknown outcome nothing else runs: the supplier has to look at the network first.
  if (!s.detenida && !completa(s.decisiones)) {
    falloModelo ??= "el modelo no dejó la decisión que pedía la tarea";
    const causa = falloModelo.startsWith("el modelo falló") ? "el modelo no respondió" : falloModelo.startsWith("se agotaron") ? "se agotaron los turnos" : "respuesta del modelo inválida";
    respaldoUsado = true;
    try {
      toolkit ??= toolkitDe(s);
      await respaldo(toolkit.getHederaAgentKitAPI(), causa);
    } catch (e) {
      error = `el modo conservador también falló: ${((e as Error)?.message ?? "error").slice(0, 160)}`;
    }
  } else if (s.detenida) {
    error = "un resultado de transacción quedó desconocido; la ejecución se detuvo";
  }
  return { decisiones: s.decisiones, modo: respaldoUsado ? "respaldo" : "modelo", bloqueos: s.bloqueos, falloModelo, error };
}

function toolkitDe(s: Sesion) {
  return new HederaLangchainToolkit({
    client: s.hedera,
    configuration: {
      plugins: [pluginAgroplaza(s)],
      context: { mode: AgentMode.AUTONOMOUS, accountId: despliegue.cuentas.agente.id, hooks: [new PoliticaLimites(s), new RegistroHcs(s)] },
    },
  });
}

/** A client asks for credit. */
export function solicitar(solicitud: Solicitud, mesa: Mesa): Promise<Resultado> {
  return exclusivo(() => solicitarSinCola(solicitud, mesa));
}

async function solicitarSinCola(solicitud: Solicitud, mesa: Mesa): Promise<Resultado> {
  if (!getCliente(solicitud.cliente)) throw new ErrorAgente(`El cliente ${solicitud.cliente} no está en el directorio`, 404);
  if (!(solicitud.montoUsd > 0)) throw new ErrorAgente("montoUsd debe ser mayor que cero", 400);
  const minimo = modoDemo() ? 0.001 : proveedor.plazoMinimoDias;
  if (!(solicitud.plazoDias >= minimo) || solicitud.plazoDias > proveedor.plazoMaximoDias) {
    throw new ErrorAgente(`plazoDias debe estar entre ${minimo} y ${proveedor.plazoMaximoDias}`, 400);
  }
  const s = await Sesion.abrir(solicitud, mesa);
  try {
    const tarea = `Solicitud de crédito: el cliente ${solicitud.cliente} pide ${solicitud.montoUsd} US$ a ${solicitud.plazoDias} días. Decide y actúa. La tarea termina con una decisión de crédito sobre este cliente: abrir_credito (lo pedido o menos) o rechazar_credito. Antes, si hace falta, publica el precio del grano, fija la capacidad del cliente o cede una promesa para liberar capital.`;
    const tieneCredito = (d: Decision[]) => d.some((x) => x.tipo === "credito" && x.cliente === solicitud.cliente && x.montoUsd !== undefined);
    return await ejecutar(s, tarea, tieneCredito, (api, causa) => respaldoSolicitud(s, api, causa));
  } finally {
    s.cerrar();
  }
}

/** The periodic review. */
export function revisarLibro(mesa: Mesa): Promise<Resultado> {
  return exclusivo(() => revisarSinCola(mesa));
}

async function revisarSinCola(mesa: Mesa): Promise<Resultado> {
  const s = await Sesion.abrir(undefined, mesa);
  try {
    const tarea = `Revisión periódica del libro. Mira, en este orden: (1) precio de referencia de cada grano: publícalo si falta, está vencido o se movió respecto del cierre de Chicago menos flete; (2) fijar precio a futuro de parte de alguna promesa si el precio está alto frente a su media y el proveedor carga mucho riesgo de precio sin cubrir; (3) ceder promesas al fondo si el capital libre es escaso y compensa el descuento; (4) canjear grano que el proveedor tenga en el contrato, o mantenerlo; (5) resolver promesas vencidas. Decide cada punto; si nada conviene, usa esperar y di por qué.`;
    return await ejecutar(s, tarea, (d) => d.length > 0, (api, causa) => respaldoRevision(s, api, causa));
  } finally {
    s.cerrar();
  }
}
