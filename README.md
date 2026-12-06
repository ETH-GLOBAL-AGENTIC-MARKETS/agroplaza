# AgroPlaza

**An AI agent that runs a farm supplier's credit desk on Hedera.** It decides who gets credit against the next harvest, how much and on what terms, what to do when a client pays only part, and when to turn open credits into cash. It acts by itself inside limits written in a contract, asks for the owner's wallet signature above them, and writes every decision, with its reason, to a public record.

Built at ETHGlobal Agentic Markets, for Hedera's **Smartest DeFi Agent** prize.

| | |
|---|---|
| Repository | https://github.com/ETH-GLOBAL-AGENTIC-MARKETS/agroplaza |
| Network | Hedera testnet |
| Registry of desks and token treasury | [`0.0.11755549`](https://hashscan.io/testnet/contract/0.0.11755549) |
| Sample desk (credit contract) | [`0.0.11755586`](https://hashscan.io/testnet/contract/0.0.11755586) |
| Sample desk's decision record (HCS) | [`0.0.11755592`](https://hashscan.io/testnet/topic/0.0.11755592) |
| Agent account | [`0.0.11754502`](https://hashscan.io/testnet/account/0.0.11754502) |
| A decision the agent executed | [settling a past-due credit](https://hashscan.io/testnet/transaction/0x3acdd76becbf734af3fb40189deeee949811cc2d80b172252183386d06cd8303) |
| Live app | Not redeployed yet: run it locally (below) |
| Demo video | Not published yet |

## The problem

In rural Bolivia a supplier of farm inputs and parts sells today and is paid at harvest, in grain or in cash. That credit is run by eye:

- **Who gets credit, and how much, lives in someone's head and a notebook.**
- **Terms are the same for everyone**, because working them out per client by hand is not feasible.
- **Money is tied up until harvest.** Nobody outside can verify the book, so it cannot be turned into cash earlier.

Fixed terms exist because the process is manual. An agent that has the client's history, the open book, the supplier's capital and the grain price in front of it can set terms per client and per moment, and a contract can make sure it never steps outside what the owner allowed.

## What the agent decides

| Decision | Example from a real run on testnet |
|---|---|
| Who gets credit, and how much | Asked for US$ 25,000; the per-client limit is 18,000: cut down and sent for the owner's signature because it is above what the agent may grant alone |
| Refuse | The debt registry shows a debt for this client: no credit, recorded with the reason |
| On what terms | 7% margin for a client with five settled campaigns; a higher margin and threshold for a newer one |
| What happens when a client pays part | 85% of the grain delivered at the due date: the credit is closed and the shortfall rolls to the next campaign with the agreed surcharge |
| When to turn credit or grain into cash | Sell a credit to the buyers' fund at a discount, swap grain for dollars, or wait: "holding 13 t of maize because the price is 3.2% under its three-month average" |
| Reference price | Publishes the grain price the contract uses, from Chicago futures less freight |
| Wait | Doing nothing is also a decision and is recorded with its reason |

Every one of these is a transaction the agent signs with its own Hedera account, or a recorded refusal or wait.

## How the agent makes a decision

```mermaid
flowchart TD
  T[Trigger: a credit request<br/>or a review of the book] --> R[Read live state]
  R --> C[Context for the model<br/>client file · open book · capital left<br/>concentration · grain price and trend]
  C --> M[Claude reasons and picks a tool<br/>Hedera Agent Kit, autonomous mode]
  M --> P{Policy: hard rules<br/>checked in code}
  P -- blocked --> B[Recorded on HCS as<br/>'a limit stopped it']
  B --> M
  P -- allowed --> S{Simulate against<br/>the contract}
  S -- within the agent's cap --> X[Execute on the contract]
  S -- above the cap --> Q[Propose: stored on the contract,<br/>waits for the owner's wallet]
  X --> H[Decision + reason to HCS]
  Q --> H
```

1. **Read.** One call reads the whole desk from the contract: every credit, what was delivered, client capacity and blocks, the buyers' fund, pending proposals, reference prices. A second fetches a year of daily Chicago closes.
2. **Context.** The model receives numbers computed in code from that state, never numbers it has to trust itself for: capital out, capital left, exposure per client, the client's file (hectares, years as a client, campaigns settled in full and in part, debt-registry result), expected harvest, and for each grain the price against its 20- and 90-day averages. Clients are identified by an id; names never reach the model's output or the chain.
3. **Reason.** There is no formula. The prompt states the supplier's objective (collect as much as possible this campaign without exceeding available capital or concentrating the book in one client) and the model weighs history, pledged harvest against capacity, free capital, time to harvest and price trend. It chooses the amount and the terms: margin, early and late surcharge, early window, threshold, due date.
4. **Act through tools.** Each contract operation is one tool built on the Hedera Agent Kit (`BaseTool`): `publicar_precio`, `fijar_capacidad`, `abrir_credito`, `rechazar_credito`, `fijar_precio_futuro`, `ceder_promesa`, `canjear_grano`, `resolver_promesa`, `cotizar_cesion`, `esperar`. Every acting tool requires a reason.
5. **Guardrails, three layers** (next section).
6. **Record.** A hook (`AbstractHook`) writes each decision to the desk's HCS topic: type, outcome, client id, amounts, the terms chosen, the figures it was based on, the reason in Spanish and English, and the transaction hash.
7. **If the model fails**, a conservative fallback runs: it never lends (a credit request is refused and recorded as such), it only settles what is past due.

## Guardrails

**1. In the contract** ([`contracts/Trueque.sol`](contracts/Trueque.sol)). These hold even if the agent's key is stolen.

| Limit | Value |
|---|---|
| What the agent may do alone | 50 t per client (credit), per grain (swap) and overall (cession, price lock); what it uses comes back evenly over a day, so splitting an operation does not avoid it |
| Above that | The agent can only `proponer`; the owner's wallet calls `aprobar` or `rechazar` |
| Reference price | The agent cannot move it more than 10% from the price at the start of the day |
| Terms of a credit | Margin 5–15%, surcharges up to 10%, threshold 70–90%, early window up to 90 days, term up to 400 days, one rollover |
| Clients | Only the owner adds a client; the agent sets capacity for clients already in the book |
| Selling a credit | Not if it is past due, rolled from a shortfall, or has a price lock |
| Blocks | A client who defaults is blocked until every other debt of theirs is settled; the owner's manual block is separate |

**2. In code, before a tool runs** ([`src/agent/politicas.ts`](src/agent/politicas.ts), an `AbstractPolicy`). The supplier's own rules: total capital out, at most 30% of it in one client (credits waiting for signature count as used), no credit with a debt in the registry or no answer from it, one credit per request and never more than asked, a published price within 3% of the market reference, a budget of 8 transactions per run. A blocked attempt is itself written to the record.

**3. Human approval.** Proposals appear in the owner's panel with every term before signing. The owner's key never touches the server: each supplier owns their contract from their own wallet.

## The decision record on HCS

Each desk has its own topic. Only the agent's key can submit to it and nobody can edit or delete a message. One message per decision, for example:

```json
{
  "v": 1, "tipo": "credito", "resultado": "pide-firma",
  "cliente": "c-104", "grano": "soya", "montoUsd": 18000, "toneladas": 51.746,
  "condiciones": { "margen": 0.07, "recargoTemprano": 0.03, "diasTemprano": 30, "recargoTardio": 0.06, "umbral": 0.75 },
  "motivo": "…", "motivoEn": "…",
  "datos": { "pedidoUsd": 25000, "libreUsd": 27625, "limiteClienteUsd": 18000 },
  "propuesta": 0, "tx": "0x…", "fecha": "2026-12-06T02:21:23.000Z"
}
```

Outcomes: `ejecuta` (done), `recorta` (granted less), `rechaza`, `pide-firma` (waiting for the owner), `espera`, `bloqueada` (a limit stopped the agent). The panel's Agent screen reads the topic back from the mirror node and links every entry to HashScan.

## What Hedera asks for, and where it is

| Smartest DeFi Agent | Where |
|---|---|
| An AI agent that decides on and executes at least one DeFi action on Hedera testnet | Credit origination, settlement of a past-due credit, price publication, cession and swap are contract calls signed by the agent account [`0.0.11754502`](https://hashscan.io/testnet/account/0.0.11754502); see its transactions and the [example above](https://hashscan.io/testnet/transaction/0x3acdd76becbf734af3fb40189deeee949811cc2d80b172252183386d06cd8303) |
| README: setup, architecture, how the agent decides | This document |
| Demo video of five minutes or less | Not published yet |
| *Extra:* reacts to live data | Chicago futures closes fetched on every run, and the live state of the contract. When the market feed fails the agent is told so and may not publish a price |
| *Extra:* guardrails such as spending limits or human approval | Three layers, above. The treasury pattern Hedera suggests: the agent proposes, the owner signs, the contract executes |
| *Extra:* useful decision audit trail on HCS | One topic per desk, every decision and every blocked attempt, with reasons and figures |
| *Extra:* x402, ERC-8004 / HCS-14, multiple agents | Not built |

Hedera services used: **Smart Contract Service** (credit contract per supplier, registry), **Token Service** (three grain tokens and a test dollar, created and minted by a contract through the HTS system contract), **Consensus Service** (decision record), **Agent Kit** (tools, policy, hook), **Mirror Node** (reading the record and account ids).

## Architecture

```mermaid
flowchart LR
  W[Supplier's wallet<br/>MetaMask] -->|signs approvals,<br/>sales, withdrawals| D
  UI[Panel · Next.js] --> API[Server routes]
  API --> AG[Agent<br/>Claude + Hedera Agent Kit<br/>own Hedera account]
  MK[Chicago futures] --> AG
  AG -->|acts within its cap,<br/>proposes above it| D[Desk: Trueque contract<br/>one per supplier]
  AG -->|every decision| HCS[HCS topic<br/>one per supplier]
  SILO[Silo] -->|certifies deliveries| D
  D --> REG[Mesas: registry of desks<br/>+ treasury of the tokens]
  REG --> HTS[Grain tokens · test dollar<br/>HTS]
  FUND[Buyers' fund] <-->|dollars for credits and grain| D
```

**One desk per wallet, no database.** When a wallet connects for the first time, the server deploys a `Trueque` contract with that wallet as owner, creates its HCS topic, registers both in `Mesas`, loads an opening book and gives up its setup rights (`cerrarMontaje`). From then on only that wallet and the agent, inside its limits, can move anything. `Mesas` is also the treasury of one shared set of HTS tokens, minted only when a registered desk asks; this brought opening a desk down from about 100 HBAR to about 11.

**How a credit lives on the contract.** A sale on credit becomes a *harvest promise*: the dollars are converted to grain at the reference price of the day, plus the margin, and that tonnage is fixed. When the silo certifies a delivery, grain tokens are minted and applied to the client's promises. At the due date, a promise fully delivered is settled; one delivered above its threshold rolls its shortfall, with the surcharge, to the next campaign and the client keeps their line; below the threshold the client is blocked. Before harvest the holder can lock a forward price against the buyers' fund, or sell the whole promise to the fund at a discount for the days left.

| Path | Contents |
|---|---|
| [`contracts/Trueque.sol`](contracts/Trueque.sol) | A supplier's credit desk: promises, terms, cap and proposals, price locks, cession, deliveries, rollover, swap |
| [`contracts/Mesas.sol`](contracts/Mesas.sol) | Registry of desks and treasury of the HTS tokens |
| [`src/agent/`](src/agent) | The agent: prompt and loop (`agente.ts`), tools (`herramientas.ts`), hard rules (`politicas.ts`), run state (`sesion.ts`), chain and HCS (`cadena.ts`), market (`mercado.ts`), sessions (`acceso.ts`), opening a desk (`mesa.ts`) |
| [`src/app/api/`](src/app/api) | Routes: desk, state, agent request and review, decisions, wallet session, stand-in silo |
| [`src/lib/chain/`](src/lib/chain) | Reader of the contract, types, ABIs and deployed identifiers |
| [`src/lib/exposicion.ts`](src/lib/exposicion.ts) | Capital out and concentration: one definition for the agent's rules and the screens |
| [`src/components/`](src/components) | Panel (Today, Credits, Cash, Agent), landing and docs pages |
| [`scripts/hedera.mts`](scripts/hedera.mts) | Compile, deploy, seed, and an end-to-end scenario that checks every balance on testnet |
| [`scripts/agente.mts`](scripts/agente.mts) | Run the agent from the terminal |

## Try it

1. Open the app and press **Connect wallet** (MetaMask; Hedera testnet is added automatically).
2. Press **Open my desk** and sign the sign-in message (free). In about a minute you own a contract with sample clients and four open credits, and receive a little test HBAR for gas.
3. Follow the six guided steps on **Today**:
   1. Ask for a credit: try US$ 25,000 for the large contractor. The agent cuts it to the per-client limit and, being above its cap, sends it for your signature.
   2. Approve it with your wallet.
   3. See it in **Credits**.
   4. Register a delivery of grain for a client.
   5. Press **Review now** after the short maize credit falls due (15 minutes after the desk opens): the agent settles it and rolls the shortfall.
   6. Sell a credit to the buyers' fund from **Cash**.
4. **Agent** shows every decision with its reason and links to the public record.

Without a wallet the panel shows the sample desk, read-only.

## Run it locally

Requires Node 24.22 or later and a Hedera testnet account (ECDSA) with test HBAR from [portal.hedera.com](https://portal.hedera.com).

```bash
npm install
cp .env.example .env.local     # fill in the operator account and the Anthropic key
npx tsx scripts/hedera.mts compilar    # build both contracts
npx tsx scripts/hedera.mts cuentas     # create the agent, silo and buyer accounts
npx tsx scripts/hedera.mts registro    # deploy the registry and create the four tokens (once, ~100 HBAR)
npx tsx scripts/hedera.mts desplegar   # deploy the sample desk and its topic
npx tsx scripts/hedera.mts sembrar     # load its opening book
npm run dev
```

Open http://localhost:3000. Keys live only in `.env.local`, which is not committed; on a host they go in its secret store. The supplier's key is never on the server.

```bash
npx tsx scripts/hedera.mts escenario                    # the whole credit cycle on testnet, with every balance checked
npx tsx scripts/agente.mts solicitud c-104 25000 90     # ask the agent for a credit
npx tsx scripts/agente.mts tick                         # have it review the book
npx tsx scripts/agente.mts decisiones                   # read the record back from HCS
```

## What is real and what is simulated

| Real | Simulated |
|---|---|
| Contracts and tokens on Hedera testnet | The clients and the supplier's numbers (capital, concentration limit) are invented sample data |
| The agent's decisions, its transactions and their HCS record | The debt-registry answer: each sample client carries a fixed result |
| Grain prices: daily Chicago futures closes, in US dollars per tonne; soy less US$ 90 of freight (an estimate inside a documented range of 80 to 100) | The silo: the server signs the delivery certificate with a stand-in silo key |
| Wallet signatures of the owner | The buyers' fund and its test dollars |

The price series comes from a public, unofficial market data endpoint; production needs a licensed source. Anyone may open a desk during the hackathon; access control for who may open one is not built.

## What comes next

| Today | Next |
|---|---|
| Sample directory of clients | Import the supplier's own book and history |
| Debt-registry result is a fixture | Query the public registry of debts |
| Stand-in silo | Partner silos signing each delivery with their own account |
| MetaMask | Social login, for owners who have never used a wallet |
| The supplier funds the credit and can sell it to a test fund | A real pool that buys credits, so suppliers are paid on the day of the sale |
| Test dollar | Cash-out to bolivianos |

## How we used AI

AI tools were used as coding and research assistants. What they produced, and what a person decided or checked, is recorded per contributor in [`docs/ai-usage.md`](docs/ai-usage.md); see [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Solidity · ethers · Hedera Agent Kit · Hiero SDK · LangChain · Claude
