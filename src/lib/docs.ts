/**
 * Technical facts shown in the docs page. Texts live in `dict.ts`,
 * matched by position. Identifiers come from the deployment file and link
 * to the explorer.
 */
import despliegue from "./chain/deployment.json";

export const veredictos = ["ok", "ok", "warn", "neutral", "neutral", "warn"] as const;

export const sponsors: {
  sponsor: string;
  producto: string;
  estado: "vivo";
}[] = [
  { sponsor: "Hedera", producto: "Smart Contract Service (EVM)", estado: "vivo" },
  { sponsor: "Hedera", producto: "Token Service (HTS)", estado: "vivo" },
  { sponsor: "Hedera", producto: "Consensus Service (HCS)", estado: "vivo" },
  { sponsor: "Hedera", producto: "Agent Kit", estado: "vivo" },
];

export type TipoDespliegue = "contract" | "token" | "topic" | "account";

export const despliegues: {
  red: string;
  /** Network identifier. `null` until deployed. */
  id: string | null;
  explorador: TipoDespliegue | null;
}[] = [
  // The registry holds each wallet's desk and the treasury of the shared tokens.
  { red: "Hedera testnet", id: despliegue.registro, explorador: "contract" },
  { red: "Hedera testnet", id: despliegue.tokens.soya.id, explorador: "token" },
  { red: "Hedera testnet", id: despliegue.tokens.maiz.id, explorador: "token" },
  { red: "Hedera testnet", id: despliegue.tokens.trigo.id, explorador: "token" },
  { red: "Hedera testnet", id: despliegue.tokens.dolar.id, explorador: "token" },
  // The show desk: read-only, owned by the project.
  { red: "Hedera testnet", id: despliegue.truequeId, explorador: "contract" },
  { red: "Hedera testnet", id: despliegue.tema ?? null, explorador: "topic" },
  { red: "Hedera testnet", id: despliegue.cuentas.agente.id, explorador: "account" },
];
