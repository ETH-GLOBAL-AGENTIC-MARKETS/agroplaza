/**
 * Settings and shared errors of the agent. Server side only.
 */

/** Model that decides. Override with AGENT_MODEL. */
export const modeloNombre = () => process.env.AGENT_MODEL ?? "claude-sonnet-5-5";

/** What one request may spend. The code stops the run, not the model. */
export const PRESUPUESTO = { transacciones: 8, turnos: 12 } as const;

/** Demo mode: open routes without a secret and accept fractions of a day as a term. */
export const modoDemo = () => process.env.AGROPLAZA_DEMO === "1";

/** An error whose message is safe to show and carries the HTTP status to answer with. */
export class ErrorAgente extends Error {
  constructor(
    mensaje: string,
    readonly estado = 500,
  ) {
    super(mensaje);
  }
}

/** Reads a secret from the environment. The value is never printed or put in an error. */
export function secreto(nombre: string): string {
  const valor = process.env[nombre];
  if (!valor) throw new ErrorAgente(`Falta ${nombre} en el entorno`, 500);
  return valor;
}

/** A tool call the limits policy stopped. Carries what was attempted so the block can be recorded. */
export class ErrorPolitica extends Error {
  constructor(
    mensaje: string,
    readonly metodo: string,
    readonly params: Record<string, unknown>,
    /** True when the run is already stopped: nothing to record. */
    readonly silenciosa = false,
  ) {
    super(mensaje);
  }
}

/** A transaction was sent and its outcome could not be read back. */
export class ErrorTxDesconocida extends ErrorAgente {
  constructor(
    readonly hash: string,
    readonly metodo: string,
  ) {
    super(`No se pudo confirmar el resultado de ${metodo} (${hash})`, 502);
  }
}

let ocupado = false;

/** One agent run at a time across the process. A second caller gets 429. */
export async function exclusivo<T>(tarea: () => Promise<T>): Promise<T> {
  if (ocupado) throw new ErrorAgente("El agente está ocupado. Intenta en un momento.", 429);
  ocupado = true;
  try {
    return await tarea();
  } finally {
    ocupado = false;
  }
}
