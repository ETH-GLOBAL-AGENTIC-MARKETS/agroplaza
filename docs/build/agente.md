# Task: the agent

Read `docs/build/README.md` first.

Build the service that decides and acts for the supplier: an AI agent on Claude, using the Hedera Agent Kit, that signs with its own Hedera account, stays inside its limits, and writes every decision with its reason to HCS.

## You own

- `src/agent/**` (new)
- `src/app/api/agente/**` (new)
- `src/app/api/demo/**` (new)
- `scripts/agente.mts` (new)

## Stack

- `@hashgraph/hedera-agent-kit` v4 with `@hashgraph/hedera-agent-kit-langchain`, `langchain` v1 and `@langchain/anthropic`. All installed. Read the package READMEs and `docs/` inside `node_modules/@hashgraph/hedera-agent-kit*` before writing code, and the project skills `agent-kit-plugin`, `hedera-policy-creation`, `hedera-hook-creation` and `hedera-consensus-service` under `.claude/skills/`. Trust those over memory: v4 changed the API.
- If the LangChain adapter cannot be made to work after a real attempt, keep the kit's tools, policies and client and drive them with the model directly. Say so in your report.
- Model: `process.env.AGENT_MODEL ?? "claude-sonnet-5-5"`. Key: `ANTHROPIC_API_KEY`.
- Agent account: `AGENT_PRIVATE_KEY` (ECDSA, hex with 0x). Account id and addresses are in `deployment.json` under `cuentas.agente`. Silo: `SILO_PRIVATE_KEY`.
- HCS topic: `deployment.json` → `tema`. Only the agent key can submit.
- The kit has no generic contract-call tool on purpose. Write one tool per contract operation, as kit tools (`BaseTool`), so policies and hooks apply.

## What the agent decides

Nothing below is a fixed formula. The model reasons over the context and chooses; the code only checks the result against the limits.

1. **Credit request.** Given a client and an amount: grant it, grant less, or refuse; and choose the terms — margin, early and late surcharge, early window in days, partial-payment threshold, due date — inside the contract limits. It weighs the client's record (`clientes.ts`: campaigns settled, partial ones, years, registry check, producer or contractor), how much of the harvest is already pledged, the supplier's free capital and concentration limit (`proveedor.ts`), the time to harvest and the price trend. A debt in the registry, or no answer from it, means no credit: that one is a hard rule.
2. **Capacity.** How much grain a client may pledge (`fijarCliente`), from hectares, expected yield and record.
3. **Reference price.** Publish it from the real Chicago closes (`precios.ts`, soy less freight) when it is missing, stale or has moved.
4. **Price lock.** Whether to sell forward part of a promise now, given the price against its recent average and how much price risk the supplier already carries.
5. **Cession.** Whether to sell a promise to the fund for dollars now. Worth it when capital is short and there is demand for new credit: compare what the freed capital earns (the supplier's gross margin on a new sale) with the discount the fund charges.
6. **Swap.** Whether to turn grain received into dollars now or hold it.
7. **Due dates.** Resolve promises past due.
8. **Wait.** Deciding to do nothing is a decision and is recorded too.

## Guardrails, in code

- **Limits policy**: before any transaction, check terms against the contract limits (`LIMITES` in `src/lib/chain/types.ts`), and amounts against the cap. Above the cap the agent proposes (`proponer`) instead of executing, and the decision's result is `pide-firma`.
- **Tool allowlist**: the model can only call the tools you define. No transfer, approve or generic call tools.
- **Per-run budget**: at most 8 transactions and 12 model turns per request.
- **Hard rules** that the model cannot override: registry result, blocked client, capital and concentration limits.
- **Fallback**: if the model fails or returns something invalid, apply conservative rules and say so in `motivo`.
- Simulate before sending when possible (`staticCall`) and turn a revert into a clear `motivo`.

## The record

Every decision is one `Decision` (see `src/lib/chain/types.ts`) submitted as JSON to the HCS topic, signed by the agent, after the transaction it describes (include `tx`). Under 1,000 bytes: `motivo` at most 280 characters, in Spanish, plain, with the numbers that mattered. Never a client's name or identity number: only the directory id.

## API

All responses JSON. `POST` routes are allowed only when `process.env.AGROPLAZA_DEMO === "1"` or the request carries `Authorization: Bearer ${AGENT_API_SECRET}`; otherwise 401. Set `export const maxDuration = 300` on routes that run the agent.

| Route | Body | Returns |
|---|---|---|
| `POST /api/agente/solicitudes` | `{ cliente: string, montoUsd: number, plazoDias: number }` | `{ decisiones: Decision[] }` — the credit decision, plus any cession it made first to free capital |
| `POST /api/agente/tick` | none | `{ decisiones: Decision[] }` — reviews prices, locks, cessions, swaps and due dates |
| `GET /api/agente/decisiones?limite=50` | — | `{ decisiones: DecisionRegistrada[] }`, newest first, read from the mirror node |
| `POST /api/demo/entrega` | `{ cliente: string, toneladas: number }` | `{ tx: string }` — the silo certifies a delivery, signed with the silo key. Demo only: 403 unless `AGROPLAZA_DEMO === "1"` |

`plazoDias` must be within the supplier's limits, except in demo mode, where a fraction of a day is accepted so a due date can be shown live.

Errors: `{ error: string }` with a 4xx or 5xx status. Never include a stack trace or a key.

## Script

`npx tsx scripts/agente.mts solicitud <cliente> <montoUsd> <plazoDias>`, `… tick`, `… decisiones`. It loads `.env.local` and calls the same functions as the routes, so the agent can be tested without the web server.

## Checks

Run all and paste the output:

1. `npx tsc --noEmit` — no errors.
2. `npx eslint src/agent src/app/api/agente src/app/api/demo scripts/agente.mts` — no errors.
3. `npx tsx scripts/agente.mts solicitud c-101 3000 60` — a decision that executes on testnet, with a transaction hash.
4. `npx tsx scripts/agente.mts solicitud c-107 2000 60` — refused: debt in the registry. No transaction except the HCS record.
5. `npx tsx scripts/agente.mts solicitud c-104 40000 90` — above the cap or the limits: `pide-firma` with a proposal id, or `recorta` with the reason.
6. `npx tsx scripts/agente.mts tick` — at least a price decision.
7. `npx tsx scripts/agente.mts decisiones` — the decisions above, read back from the topic.
8. `npx tsx scripts/hedera.mts estado` — the new promises are there.

Testnet HBAR is limited: the agent account has about 60. Do not loop the checks.
