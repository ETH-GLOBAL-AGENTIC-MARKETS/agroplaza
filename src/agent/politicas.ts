/**
 * What stands between the model and the chain.
 *
 * `PoliticaLimites` is a Hedera Agent Kit policy: it runs after a tool's
 * parameters are normalised and before anything is sent, and it throws to
 * stop the call. The error goes back to the model as the tool's answer.
 * These are the hard rules: the model cannot talk its way past them.
 *
 * `RegistroHcs` is a kit hook: after a tool has run, it writes the decision
 * the tool built to the HCS topic, signed by the agent.
 */
import {
  AbstractHook,
  AbstractPolicy,
  type PostParamsNormalizationParams,
  type PostSecondaryActionParams,
} from "@hashgraph/hedera-agent-kit";
import { getCliente } from "../lib/clientes";
import { LIMITES, type Decision, type EstadoChain } from "../lib/chain/types";
import { proveedor } from "../lib/proveedor";
import { COMPROMETIBLE } from "../lib/agent";
import { ErrorPolitica, PRESUPUESTO, modoDemo } from "./config";
import { CON_TRANSACCION, NOMBRES, cotizar } from "./herramientas";
import { Sesion, cosechaEsperada, kgDeCredito, precioVigente } from "./sesion";
import { tendencia } from "./mercado";

/** How far a published price may sit from the Chicago close less freight. */
export const TOLERANCIA_PRECIO = 0.03;
/** Largest share of a promise's pending grain that may be sold forward. */
export const MAXIMO_FIJADO = 0.5;
/** Largest discount the agent accepts on a cession. */
export const DESCUENTO_MAXIMO_CESION = 0.15;
/** Demo: shortest term accepted, in days (about 90 seconds). */
const PLAZO_MINIMO_DEMO = 0.001;

const t = (n: number) => `${Math.round(n * 10) / 10} t`;
const usd = (n: number) => `${Math.round(n).toLocaleString("en-US")} US$`;

function promesaDe(estado: EstadoChain, id: number) {
  const p = estado.promesas[id];
  if (!p) throw new Error(`No existe la promesa ${id}`);
  return p;
}

function necesitaPrecio(s: Sesion, grano: "soya" | "maiz" | "trigo") {
  const px = precioVigente(s.estado, grano);
  if (!px?.vigente) return `El precio de ${grano} en el contrato falta o está vencido (más de ${LIMITES.vigenciaPrecioDias} días): publícalo antes.`;
  return null;
}

/**
 * The hard rules, as a pure function of the run's state and the call.
 * Returns the reason a call must not go ahead, or null.
 */
export async function revisar(s: Sesion, metodo: string, p: Record<string, unknown>): Promise<string | null> {
  if (s.detenida) return "SILENCIO";
  if (CON_TRANSACCION.includes(metodo) && s.txs >= PRESUPUESTO.transacciones) {
    return `Se agotó el presupuesto de la solicitud: ${PRESUPUESTO.transacciones} transacciones. Termina con esperar o con lo ya hecho.`;
  }

  switch (metodo) {
    case NOMBRES.PUBLICAR_PRECIO: {
      const g = p.grano as "soya" | "maiz" | "trigo";
      if (!s.mercado.vivo) return "Los datos de mercado no están en vivo (se usa la copia incluida en la aplicación): no se publica ningún precio con ellos.";
      const ref = tendencia(s.mercado, g).referencia;
      const usdP = p.usd as number;
      const actual = precioVigente(s.estado, g);
      if (actual?.vigente && Math.abs(usdP - actual.usd) / actual.usd > 0.1) {
        return `El contrato no admite mover el precio más de 10% de una vez: el vigente es ${actual.usd}; publica entre ${Math.round(actual.usd * 0.9 * 10) / 10} y ${Math.round(actual.usd * 1.1 * 10) / 10} y repite en el próximo turno.`;
      }
      if (Math.abs(usdP - ref) / ref > TOLERANCIA_PRECIO) {
        return `El precio ${usdP} se aleja más de ${TOLERANCIA_PRECIO * 100}% de la referencia ${ref} US$/t (cierre de Chicago menos flete).`;
      }
      return null;
    }

    case NOMBRES.FIJAR_CAPACIDAD: {
      const ficha = getCliente(p.cliente as string);
      if (!ficha) return `El cliente ${p.cliente} no está en el directorio.`;
      if (ficha.registroDeudas !== "limpio") return `Regla dura: el registro de deudas de ${ficha.id} está en "${ficha.registroDeudas}"; no se le abre línea.`;
      const maxima = cosechaEsperada(ficha) * COMPROMETIBLE.techo;
      if ((p.capacidadToneladas as number) > maxima) {
        return `La capacidad pedida pasa de la mitad de la cosecha esperada de ${ficha.id} (${t(cosechaEsperada(ficha))}): máximo ${t(maxima)}.`;
      }
      const enRed = s.estado.clientes.find((c) => c.cliente === ficha.id);
      if (enRed?.bloqueado) return `Regla dura: ${ficha.id} está bloqueado en el contrato.`;
      return null;
    }

    case NOMBRES.ABRIR_CREDITO: {
      const solicitud = s.solicitud;
      if (!solicitud) return "Solo se abre crédito para una solicitud; esta ejecución no tiene ninguna.";
      if (s.concedido) return "Ya se concedió (o propuso) un crédito en esta solicitud: solo se concede uno por solicitud, y no se reparte en partes.";
      const ficha = getCliente(p.cliente as string);
      if (!ficha || ficha.id !== solicitud.cliente) return `Solo se puede abrir crédito al cliente de la solicitud (${solicitud.cliente}).`;
      if (ficha.registroDeudas !== "limpio") {
        return `Regla dura: el registro de deudas de ${ficha.id} está en "${ficha.registroDeudas}". Una deuda en el registro, o ninguna respuesta de él, significa sin crédito.`;
      }
      const enRed = s.estado.clientes.find((c) => c.cliente === ficha.id);
      if (!enRed) return `${ficha.id} no está en el contrato: fija su capacidad primero.`;
      if (enRed.bloqueado) return `Regla dura: ${ficha.id} está bloqueado en el contrato por incumplimiento.`;
      const faltaPrecio = necesitaPrecio(s, ficha.grano);
      if (faltaPrecio) return faltaPrecio;

      const monto = p.montoUsd as number;
      if (monto > solicitud.montoUsd) return `No se puede conceder más de lo pedido (${usd(solicitud.montoUsd)}).`;
      const libro = s.libro;
      if (monto > libro.libreUsd) {
        return `Regla dura de capital: quedan ${usd(libro.libreUsd)} libres de ${usd(proveedor.capitalParaCredito)} y se piden ${usd(monto)}.`;
      }
      const limiteCliente = proveedor.capitalParaCredito * proveedor.concentracionMaxima;
      const yaExpuesto = libro.porCliente[ficha.id] ?? 0;
      if (yaExpuesto + monto > limiteCliente) {
        return `Regla dura de concentración: un cliente no puede pasar de ${usd(limiteCliente)} (${proveedor.concentracionMaxima * 100}% del capital) y ${ficha.id} ya tiene ${usd(yaExpuesto)}; cabe como máximo ${usd(Math.max(limiteCliente - yaExpuesto, 0))}.`;
      }

      const margen = p.margen as number;
      const rt = p.recargoTemprano as number;
      const rl = p.recargoTardio as number;
      const dias = p.diasTemprano as number;
      const um = p.umbral as number;
      if (margen < LIMITES.margen[0] || margen > LIMITES.margen[1]) return `Margen fuera del contrato: ${LIMITES.margen[0]} a ${LIMITES.margen[1]}.`;
      if (rt < 0 || rl > LIMITES.recargoMaximo || rt > rl) return `Recargos fuera del contrato: 0 a ${LIMITES.recargoMaximo}, y el tardío no menor que el temprano.`;
      if (dias < 0 || dias > LIMITES.diasTempranoMaximo) return `Ventana temprana fuera del contrato: 0 a ${LIMITES.diasTempranoMaximo} días.`;
      if (um < LIMITES.umbral[0] || um > LIMITES.umbral[1]) return `Umbral fuera del contrato: ${LIMITES.umbral[0]} a ${LIMITES.umbral[1]}.`;

      const plazo = p.plazoDias as number;
      const minimo = modoDemo() ? PLAZO_MINIMO_DEMO : proveedor.plazoMinimoDias;
      if (plazo < minimo || plazo > proveedor.plazoMaximoDias) {
        return `Plazo fuera de los límites del proveedor: ${minimo} a ${proveedor.plazoMaximoDias} días.`;
      }

      const kg = kgDeCredito(s.estado, ficha.grano, monto, margen) / 1000;
      if (enRed.abiertoToneladas + kg > enRed.capacidadToneladas) {
        return `Supera la capacidad de ${ficha.id} en el contrato: tiene ${t(enRed.capacidadToneladas)} y ${t(enRed.abiertoToneladas)} abiertas; esta promesa pide ${t(kg)}. Sube la capacidad o concede menos.`;
      }
      return null;
    }

    case NOMBRES.FIJAR_PRECIO: {
      const promesa = promesaDe(s.estado, p.promesa as number);
      if (promesa.estado !== "vigente" || promesa.cedida) return `La promesa ${promesa.id} no está vigente en manos del proveedor.`;
      if (Date.parse(promesa.vence) <= Date.now()) return `La promesa ${promesa.id} ya venció: no se le fija precio; resuélvela.`;
      const faltaPrecio = necesitaPrecio(s, promesa.grano);
      if (faltaPrecio) return faltaPrecio;
      const tope = promesa.pendienteToneladas * MAXIMO_FIJADO;
      if (promesa.fijadoToneladas + (p.toneladas as number) > tope) {
        return `No se fija más de ${MAXIMO_FIJADO * 100}% de lo pendiente (${t(promesa.pendienteToneladas)}): ya hay ${t(promesa.fijadoToneladas)} fijadas, caben ${t(Math.max(tope - promesa.fijadoToneladas, 0))}.`;
      }
      return null;
    }

    case NOMBRES.CEDER: {
      const promesa = promesaDe(s.estado, p.promesa as number);
      if (promesa.estado !== "vigente" || promesa.cedida) return `La promesa ${promesa.id} no está vigente en manos del proveedor.`;
      if (Date.parse(promesa.vence) <= Date.now()) return `La promesa ${promesa.id} ya venció: no se cede; resuélvela.`;
      if (promesa.fijadoToneladas > 0) return `La promesa ${promesa.id} tiene precio fijado: no se puede ceder.`;
      const q = await cotizar(s, promesa.id);
      if (q.descuento > DESCUENTO_MAXIMO_CESION) return `El fondo cobra ${q.descuentoPct}% de descuento, más que el máximo de ${DESCUENTO_MAXIMO_CESION * 100}%.`;
      return null;
    }

    case NOMBRES.CANJEAR: {
      const g = p.grano as "soya" | "maiz" | "trigo";
      const falta = necesitaPrecio(s, g);
      if (falta) return falta;
      const tiene = s.estado.proveedor.grano[g];
      if ((p.toneladas as number) > tiene) return `El proveedor tiene ${t(tiene)} de ${g} en el contrato y se piden ${t(p.toneladas as number)}.`;
      return null;
    }

    case NOMBRES.RESOLVER: {
      const promesa = promesaDe(s.estado, p.promesa as number);
      if (promesa.estado !== "vigente") return `La promesa ${promesa.id} ya está ${promesa.estado}.`;
      if (Date.parse(promesa.vence) + 5000 > Date.now()) return `La promesa ${promesa.id} vence el ${promesa.vence}: aún no se puede resolver.`;
      return null;
    }

    default:
      return null;
  }
}

export class PoliticaLimites extends AbstractPolicy {
  name = "Límites de AgroPlaza";
  description = "Reglas duras del agente: condiciones dentro del contrato, capital, concentración, registro de deudas y presupuesto.";
  relevantTools = ["*"];

  constructor(private readonly s: Sesion) {
    super();
  }

  protected async shouldBlockPostParamsNormalization(params: PostParamsNormalizationParams, method: string) {
    if (!this.appliesToMethod(method)) return false;
    const razon = await revisar(this.s, method, params.normalisedParams as Record<string, unknown>);
    if (razon === "SILENCIO") {
      throw new ErrorPolitica("La ejecución está detenida: no llames más herramientas y responde con una frase.", method, {}, true);
    }
    if (razon) {
      this.s.bloqueos.push(`${method}: ${razon}`);
      throw new ErrorPolitica(razon, method, params.normalisedParams as Record<string, unknown>);
    }
    return false;
  }
}

export class RegistroHcs extends AbstractHook {
  name = "Registro de decisiones en HCS";
  description = "Escribe en el tema HCS cada decisión que una herramienta devuelve, firmada por el agente.";
  relevantTools = ["*"];

  constructor(private readonly s: Sesion) {
    super();
  }

  async postToolExecutionHook(params: PostSecondaryActionParams, method: string) {
    if (!this.appliesToMethod(method)) return;
    const raw = params.toolResult?.raw as { decision?: Decision; sinRegistro?: boolean } | undefined;
    const decision = raw?.decision;
    if (!raw || !decision) return;
    await this.s.registrar(decision);
    if (decision.sinRegistro) raw.sinRegistro = true;
  }
}
