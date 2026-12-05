/**
 * Technical facts shown in the docs page. Texts live in `dict.ts`,
 * matched by position.
 *
 * When a contract, token or topic is deployed, put its identifier here
 * and the docs page links it to the explorer.
 */

export const veredictos = ["ok", "ok", "neutral", "warn", "warn", "warn"] as const;

export const sponsors: {
  sponsor: string;
  producto: string;
  estado: "construccion" | "planificado";
}[] = [
  { sponsor: "Hedera", producto: "Smart Contract Service (EVM)", estado: "construccion" },
  { sponsor: "Hedera", producto: "Token Service (HTS)", estado: "construccion" },
  { sponsor: "Hedera", producto: "Consensus Service (HCS)", estado: "construccion" },
  { sponsor: "Hedera", producto: "Agent Kit", estado: "construccion" },
  { sponsor: "Hedera", producto: "x402", estado: "planificado" },
  { sponsor: "ENS", producto: "ENSv2 · subnames", estado: "planificado" },
  { sponsor: "ENS", producto: "ENSIP-25 · 26 · 28 · 31", estado: "planificado" },
];

export type TipoDespliegue = "contract" | "token" | "topic" | "account";

export const despliegues: {
  red: string;
  /** Network identifier. `null` until deployed. */
  id: string | null;
  explorador: TipoDespliegue | null;
}[] = [
  { red: "Hedera testnet", id: null, explorador: "contract" },
  { red: "Hedera testnet", id: null, explorador: "token" },
  { red: "Hedera testnet", id: null, explorador: "contract" },
  { red: "Hedera testnet", id: null, explorador: "token" },
  { red: "Hedera testnet", id: null, explorador: "topic" },
  { red: "Hedera testnet", id: null, explorador: "topic" },
  { red: "Hedera testnet", id: null, explorador: "account" },
  { red: "Sepolia", id: null, explorador: null },
];
