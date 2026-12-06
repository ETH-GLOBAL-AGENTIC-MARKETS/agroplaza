/**
 * Typical schedules of the long waits, measured on testnet. The server answers
 * once at the end, so the stages advance on these times; the last one stays in
 * progress until the real answer arrives.
 */
export interface Horario {
  /** Second at which each stage starts. */
  desde: number[];
  /** Seconds after which the wait is called slower than usual. */
  limite: number;
}

export const horarios = {
  mesa: { desde: [0, 8, 14, 20, 35, 52], limite: 110 },
  agente: { desde: [0, 5, 25, 30, 42], limite: 100 },
  revisar: { desde: [0, 5, 25, 45], limite: 100 },
  entrega: { desde: [0, 5], limite: 30 },
} satisfies Record<string, Horario>;

export type ClaveEspera = keyof typeof horarios;
