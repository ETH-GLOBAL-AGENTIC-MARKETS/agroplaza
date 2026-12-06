/**
 * The agent's hands on the network: its signer for the contract, its client
 * for the HCS topic, and the reader of the topic. Server side only.
 *
 * The agent signs only with AGENT_PRIVATE_KEY; the demo delivery signs with
 * SILO_PRIVATE_KEY. The supplier's key is never used here.
 */
import { Wallet, type ContractTransactionReceipt, type Overrides } from "ethers";
import { AccountId, Client, PrivateKey, TopicMessageSubmitTransaction } from "@hiero-ledger/sdk";
import { MIRROR, contrato, despliegue, interfaz, proveedorRpc } from "../lib/chain/lectura";
import type { Decision, DecisionRegistrada } from "../lib/chain/types";
import { ErrorAgente, ErrorTxDesconocida, secreto } from "./config";

/** Gas used when the estimate fails: calls that touch tokens cannot be estimated. */
const GAS_FIJO = 1_500_000n;

type Metodo = string;

/** The contract of a desk, signed with a server key. The agent and the silo are the same accounts for every desk. */
export const contratoDe = (variable: "AGENT_PRIVATE_KEY" | "SILO_PRIVATE_KEY", trueque: string) =>
  contrato(new Wallet(secreto(variable), proveedorRpc()), trueque);

/** All the text an error carries about why a call reverted. */
function textoDeError(error: unknown): string {
  const e = error as { reason?: string | null; shortMessage?: string; message?: string; info?: unknown };
  let info = "";
  try {
    info = JSON.stringify(e?.info ?? "");
  } catch {
    // circular: ignore
  }
  return `${e?.reason ?? ""} ${e?.shortMessage ?? ""} ${e?.message ?? ""} ${info}`;
}

/** Reason of a revert, if the node returned one. */
function razonDeRevert(error: unknown): string | null {
  const e = error as { code?: string; reason?: string | null };
  if (e?.code !== "CALL_EXCEPTION") return null;
  return e.reason || null;
}

/**
 * Runs the call without sending it. Returns "proponer" when the contract says
 * the agent's cap is spent (so the call must be proposed, not executed);
 * a revert with another reason becomes a clear error.
 */
export async function simular(c: ReturnType<typeof contrato>, metodo: Metodo, args: unknown[]): Promise<"ok" | "proponer"> {
  try {
    await c[metodo].staticCall(...args);
    return "ok";
  } catch (error) {
    if (/supera el tope/i.test(textoDeError(error))) return "proponer";
    const razon = razonDeRevert(error);
    if (razon) throw new ErrorAgente(`El contrato rechaza ${metodo}: ${razon}`, 422);
    // The node could not be asked (rate limit, timeout): do not send blind.
    if ((error as { code?: string })?.code !== "CALL_EXCEPTION") {
      throw new ErrorAgente(`No se pudo simular ${metodo}: la red no respondió. Intenta de nuevo.`, 503);
    }
    // A revert with no reason (token calls often answer so): let the transaction decide.
    return "ok";
  }
}

const espera = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

/** Looks a transaction up by hash, a few times: the node may not have it yet. */
async function buscarRecibo(hash: string): Promise<ContractTransactionReceipt | null> {
  for (let i = 0; i < 5; i++) {
    try {
      const r = await proveedorRpc().getTransactionReceipt(hash);
      if (r) return r as ContractTransactionReceipt;
    } catch {
      // try again
    }
    await espera(2500);
  }
  return null;
}

/**
 * Sends a transaction and waits for it. If waiting fails after the send, the
 * hash is looked up before anything is claimed: a confirmed one is returned,
 * a reverted one is an error, and one that cannot be found is `ErrorTxDesconocida`.
 */
export async function enviar(
  c: ReturnType<typeof contrato>,
  metodo: Metodo,
  args: unknown[],
  extra: Overrides = {},
): Promise<{ hash: string; recibo: ContractTransactionReceipt }> {
  let gasLimit = GAS_FIJO;
  try {
    gasLimit = ((await c[metodo].estimateGas(...args, extra)) * 13n) / 10n;
  } catch {
    // keep the fixed limit
  }
  const tx = await c[metodo](...args, { gasLimit, ...extra });
  const hash = tx.hash as string;
  let recibo: ContractTransactionReceipt | null = null;
  try {
    recibo = (await tx.wait()) as ContractTransactionReceipt | null;
  } catch (error) {
    recibo = (error as { receipt?: ContractTransactionReceipt })?.receipt ?? (await buscarRecibo(hash));
    if (!recibo) throw new ErrorTxDesconocida(hash, metodo);
  }
  if (!recibo) throw new ErrorTxDesconocida(hash, metodo);
  if (recibo.status !== 1) throw new ErrorAgente(`${metodo} falló en la red: ${hash}`, 502);
  return { hash, recibo };
}

/** First event of a name in a receipt, decoded. */
export function evento(recibo: ContractTransactionReceipt, nombre: string) {
  for (const log of recibo.logs) {
    try {
      const l = interfaz.parseLog({ topics: [...log.topics], data: log.data });
      if (l?.name === nombre) return l;
    } catch {
      // not an event of this contract
    }
  }
  return null;
}

// ---- HCS

/** Hedera client of the agent account, used only to write to the topic. */
export function clienteAgente(): Client {
  const cliente = Client.forTestnet();
  cliente.setOperator(
    AccountId.fromString(despliegue.cuentas.agente.id),
    PrivateKey.fromStringECDSA(secreto("AGENT_PRIVATE_KEY")),
  );
  return cliente;
}

const TOPE_BYTES = 1000;
const bytes = (texto: string) => Buffer.byteLength(texto, "utf8");

/** Trims a decision until its JSON fits the 1,000 bytes the record allows. */
export function ajustar(decision: Decision): string {
  const d: Decision = { ...decision, motivo: decision.motivo.slice(0, 280) };
  if (d.motivoEn) d.motivoEn = d.motivoEn.slice(0, 280);
  let texto = JSON.stringify(d);
  if (bytes(texto) > TOPE_BYTES && d.datos) {
    delete d.datos;
    texto = JSON.stringify(d);
  }
  while (bytes(texto) > TOPE_BYTES && (d.motivo.length > 40 || (d.motivoEn?.length ?? 0) > 40)) {
    if (d.motivo.length > 40) d.motivo = d.motivo.slice(0, d.motivo.length - 20).trimEnd() + "…";
    if (d.motivoEn && d.motivoEn.length > 40) d.motivoEn = d.motivoEn.slice(0, d.motivoEn.length - 20).trimEnd() + "…";
    texto = JSON.stringify(d);
  }
  return texto;
}

/** Writes one decision to the topic. Returns its sequence number. */
export async function escribirTema(cliente: Client, tema: string | null, decision: Decision): Promise<number> {
  if (!tema) throw new ErrorAgente("La mesa no tiene tema de decisiones", 500);
  const respuesta = await new TopicMessageSubmitTransaction()
    .setTopicId(tema)
    .setMessage(ajustar(decision))
    .execute(cliente);
  const recibo = await respuesta.getReceipt(cliente);
  return Number(recibo.topicSequenceNumber);
}

/** The latest decisions, newest first, read back from the mirror node. */
export async function leerTema(tema: string | null, limite = 50): Promise<DecisionRegistrada[]> {
  if (!tema) return [];
  const url = `${MIRROR}/api/v1/topics/${tema}/messages?order=desc&limit=${Math.min(Math.max(limite, 1), 100)}`;
  const respuesta = await fetch(url, { cache: "no-store" });
  if (!respuesta.ok) throw new ErrorAgente(`El nodo espejo respondió ${respuesta.status}`, 502);
  const cuerpo = (await respuesta.json()) as {
    messages: { message: string; sequence_number: number; consensus_timestamp: string }[];
  };
  return cuerpo.messages.flatMap((m) => {
    try {
      const d = JSON.parse(Buffer.from(m.message, "base64").toString("utf8")) as Decision;
      if (d.v !== 1) return [];
      return [{ ...d, secuencia: m.sequence_number, consenso: m.consensus_timestamp }];
    } catch {
      return [];
    }
  });
}
