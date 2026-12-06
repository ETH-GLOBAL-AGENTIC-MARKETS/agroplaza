<p align="center">
  <a href="https://agroplaza.vercel.app"><img src="docs/brand/mark.svg" alt="AgroPlaza" width="88" /></a>
</p>

<h1 align="center">AgroPlaza</h1>

<p align="center">
  <b>Sell on credit. Collect in grain.</b><br/>
  <a href="https://agroplaza.vercel.app">Live app</a> ·
  <a href="https://agroplaza.vercel.app/docs">Technical docs</a> ·
  <a href="https://agroplaza.vercel.app/llms.txt">llms.txt</a> ·
  <a href="https://hashscan.io/testnet/account/0.0.11754502">The agent on HashScan</a>
</p>

<p align="center">
  <a href="https://agroplaza.vercel.app"><img src="src/app/opengraph-image.png" alt="AgroPlaza: sell on credit, collect in grain. An AI agent that runs a farm supplier's credit desk on Hedera." width="820" /></a>
</p>

<p align="center">
  <a href="https://agroplaza.vercel.app/demo.mp4"><img src="docs/media/demo-video.jpg" alt="Watch the two-minute demo video of AgroPlaza" width="820" /></a><br/>
  <a href="https://agroplaza.vercel.app/demo.mp4"><b>Watch the demo video</b></a> · 2 minutes
</p>

**An AI agent that runs a farm supplier's credit desk on Hedera.** It decides who gets credit against the next harvest, how much and on what terms, what to do when a client pays only part, and when to turn open credits into cash. It acts by itself inside limits written in a contract, asks for the owner's wallet signature above them, and writes every decision, with its reason, to a public record.

Built at ETHGlobal Agentic Markets, for Hedera's **Smartest DeFi Agent** prize.

| | |
|---|---|
| Repository | https://github.com/ETH-GLOBAL-AGENTIC-MARKETS/agroplaza |
| Network | Hedera testnet |
| Registry of desks and token treasury | [`0.0.11755549`](https://hashscan.io/testnet/contract/0.0.11755549) |
| Sample desk (credit contract) | [`0.0.11765517`](https://hashscan.io/testnet/contract/0.0.11765517) |
| Sample desk's decision record (HCS) | [`0.0.11765519`](https://hashscan.io/testnet/topic/0.0.11765519) |
| Agent account | [`0.0.11754502`](https://hashscan.io/testnet/account/0.0.11754502) |
| A decision the agent executed | [settling a past-due credit](https://hashscan.io/testnet/transaction/0x3acdd76becbf734af3fb40189deeee949811cc2d80b172252183386d06cd8303) |
| Live app | https://agroplaza.vercel.app |
| Demo video | https://agroplaza.vercel.app/demo.mp4 (2 minutes) |
| For AI readers | [`/llms.txt`](https://agroplaza.vercel.app/llms.txt): the whole project in one plain-text file ([source](public/llms.txt)) |

## At a glance

- **What it is.** A web app and a set of Hedera smart contracts in which an AI agent (Claude, through the Hedera Agent Kit) operates a supplier's book of harvest-backed credit.
- **Who uses it.** The owner of a business that sells farm inputs and parts on credit and is paid at harvest, in grain or in cash. Their clients never touch the app.
- **What the agent does.** Grants, cuts or refuses credit and sets its terms per client; settles credits at their due date and rolls shortfalls; publishes the grain price; sells credits or grain for cash, or decides to wait.
- **What keeps it safe.** Limits enforced by the contract, the supplier's own rules checked in code, the owner's wallet signature for anything above the agent's cap, and a public record of every decision on Hedera Consensus Service.
- **How to try it.** Connect a browser wallet on the live app; in about a minute you own a desk on Hedera testnet with sample clients and credits, and six guided steps walk through a full credit cycle. No real money.
- **What is not real.** Clients, the supplier's figures, the debt-registry answer, the silo and the buyers' fund are simulated; contracts, tokens, the agent's decisions and transactions, prices and signatures are real. See [the table below](#what-is-real-and-what-is-simulated).

## The problem

In rural Bolivia a supplier of farm inputs and parts sells today and is paid at harvest, in grain or in cash. That credit is run by eye:

- **Who gets credit, and how much, lives in someone's head and a notebook.**
- **Terms are the same for everyone**, because working them out per client by hand is not feasible.
- **Money is tied up until harvest.** Nobody outside can verify the book, so it cannot be turned into cash earlier.

### Where this comes from

This is not a guess about how farm credit might work. The team includes a person who works in this trade in Santa Cruz, at a supplier of parts and inputs that has sold on credit against the harvest for nearly 40 years, and the product was shaped around how that desk is actually run:

- Clients order at the start of the campaign and pay when they deliver the harvest. Some are producers; others are harvest contractors who are themselves paid in grain.
- A client who delivers most of what they owe is not a defaulter. In practice they keep their line, the shortfall moves to the next campaign with a surcharge, and they can buy again. That is the rollover rule in the contract, and the reason the threshold (70–90% delivered) is a term the agent sets per client rather than a constant.
- The surcharge on a shortfall is traditionally one flat figure for everyone. It is flat because nobody recalculates it per client by hand. The owner's question was direct: why not a lower surcharge for whoever settles in the first weeks, and a higher one after? That is the early window and the two surcharges.
- A debt in the public registry of debts means no credit, with no exceptions. That one is a hard rule the agent cannot reason around.
- The owner's real worry is not a single bad client but two things at once: too much of the book in one name, and capital stuck until harvest when it is needed to restock. Hence the concentration limit, and the agent's choice between holding a credit and selling it early.

The clients, amounts and the supplier's figures in this repository are invented sample data. No real customer or business data is in the code, the contracts or the record.

Fixed terms exist because the process is manual. An agent that has the client's history, the open book, the supplier's capital and the grain price in front of it can set terms per client and per moment, and a contract can make sure it never steps outside what the owner allowed.

## Words used here

| Word | Meaning |
|---|---|
| Supplier (owner) | The business that sells parts and inputs on credit. The user of this product. Owns one desk |
| Client | A farmer or contractor who buys on credit and pays at harvest |
| Desk (*mesa*) | One supplier's credit book on Hedera: a `Trueque` contract plus an HCS topic |
| Harvest promise (*promesa*) | One credit. A debt written in tonnes of grain, with its terms fixed when it opens |
| Margin | Extra grain on top of the amount sold: the supplier's cover against price moves |
| Threshold | Share of the grain that must be delivered by the due date for the client to keep their line |
| Rollover | Moving an undelivered shortfall, plus a surcharge, to the next campaign |
| Reference price | The dollar price per tonne the contract uses to turn dollars into grain. Published by the agent |
| Buyers' fund | Dollars deposited by grain buyers. It buys credits at a discount and grain at the reference price |
| Cession | Selling a whole credit to the fund before harvest: cash now, less a discount for the days left |
| Price lock | Fixing today's price for part of the grain still owed, against the fund |
| Agent's cap | Tonnes the agent may commit by itself; above it, the owner signs |
| Silo | Where grain is delivered and certified. Delivery turns owed grain into grain tokens |
| Cash payment | Dollars a client pays outside the system, recorded by the owner on the credit. They count as grain at the reference price and reduce what is owed; no tokens are minted |

## What the agent decides

| Decision | Example from a real run on testnet |
|---|---|
| Who gets credit, and how much | Asked for US$ 25,000; the per-client limit is 18,000: cut down and sent for the owner's signature because it is above what the agent may grant alone |
| Refuse | The debt registry shows a debt for this client: no credit, recorded with the reason |
| A client's payment record counts | The contract knows how each client has paid on this desk: credits settled, rolled or past due, how much came in grain and how much in cash. The agent weighs that more than the declared history when the client asks again |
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
2. **Context.** The model receives numbers computed in code from that state, never numbers it has to trust itself for: capital out, capital left, exposure per client, the client's file (hectares, years as a client, campaigns settled in full and in part, debt-registry result), how the client has paid on this desk according to the contract (credits settled, rolled or past due; paid in grain and in cash; share covered), expected harvest, and for each grain the price against its 20- and 90-day averages. Clients are identified by an id; names never reach the model's output or the chain.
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
| Cash payments | Only the owner can record one, with their wallet; never on a credit sold to the fund or on the part with a locked price |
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
| *Extra:* reacts to live data | Chicago futures closes fetched on every run, and the live state of the contract. When the market feed fails the agent is told so and may not publish a price |
| *Extra:* guardrails such as spending limits or human approval | Three layers, above. The treasury pattern Hedera suggests: the agent proposes, the owner signs, the contract executes |
| *Extra:* useful decision audit trail on HCS | One topic per desk, every decision and every blocked attempt, with reasons and figures |
| *Extra:* x402, ERC-8004 / HCS-14, multiple agents | Not built |

Hedera services used: **Smart Contract Service** (credit contract per supplier, registry), **Token Service** (three grain tokens and a test dollar, created and minted by a contract through the HTS system contract), **Consensus Service** (decision record), **Agent Kit** (tools, policy, hook), **Mirror Node** (reading the record and account ids).

## Architecture

```mermaid
flowchart LR
  W[Supplier's wallet<br/>any browser EVM wallet] -->|signs approvals,<br/>sales, withdrawals| D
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

**How a credit lives on the contract.** A sale on credit becomes a *harvest promise*: the dollars are converted to grain at the reference price of the day, plus the margin, and that tonnage is fixed. When the silo certifies a delivery, grain tokens are minted and applied to the client's promises; when a client pays in cash instead, the owner records the dollars with their signature (`registrarPago`), they count as grain at the price of the day, and no tokens are minted. At the due date, a promise fully delivered is settled; one delivered above its threshold rolls its shortfall, with the surcharge, to the next campaign and the client keeps their line; below the threshold the client is blocked. Before harvest the holder can lock a forward price against the buyers' fund, or sell the whole promise to the fund at a discount for the days left.

| Path | Contents |
|---|---|
| [`contracts/Trueque.sol`](contracts/Trueque.sol) | A supplier's credit desk: promises, terms, cap and proposals, price locks, cession, deliveries, rollover, swap |
| [`contracts/Mesas.sol`](contracts/Mesas.sol) | Registry of desks and treasury of the HTS tokens |
| [`src/agent/`](src/agent) | The agent: prompt and loop (`agente.ts`), tools (`herramientas.ts`), hard rules (`politicas.ts`), run state (`sesion.ts`), chain and HCS (`cadena.ts`), market (`mercado.ts`), sessions (`acceso.ts`), opening a desk (`mesa.ts`) |
| [`src/app/api/`](src/app/api) | Routes: `desk`, `state`, `agent/requests`, `agent/review`, `agent/decisions`, `session`, `prices`, `demo/delivery` (stand-in silo) |
| [`src/lib/chain/`](src/lib/chain) | Reader of the contract, types, ABIs and deployed identifiers |
| [`src/lib/exposicion.ts`](src/lib/exposicion.ts) | Capital out and concentration: one definition for the agent's rules and the screens |
| [`src/lib/historial.ts`](src/lib/historial.ts) | How each client has paid on the desk, for the agent and the screens |
| [`public/llms.txt`](public/llms.txt) | The project explained for an AI reader, served at `/llms.txt` |
| [`src/components/`](src/components) | Panel (Today, Credits, Cash, Agent), landing and docs pages |
| [`scripts/hedera.mts`](scripts/hedera.mts) | Compile, deploy, seed, and an end-to-end scenario that checks every balance on testnet |
| [`scripts/agente.mts`](scripts/agente.mts) | Run the agent from the terminal |

## Try it

1. Open the app and press **Connect wallet** (an EVM wallet such as MetaMask or Rabby; Hedera testnet is added automatically).
2. Press **Open my desk** and sign the sign-in message (free). In about a minute you own a contract with sample clients and four open credits, and receive a little test HBAR for gas.
3. Follow the six guided steps on **Today**:
   1. Ask for a credit: try US$ 25,000 for the large contractor. The agent cuts it to the per-client limit and, being above its cap, sends it for your signature.
   2. Approve it with your wallet.
   3. See it in **Credits**.
   4. Register a delivery of grain for a client, or a cash payment (on desks opened after cash payments existed).
   5. Press **Review now** after the short maize credit falls due (15 minutes after the desk opens): the agent settles it and rolls the shortfall.
   6. Sell a credit to the buyers' fund from **Cash**.
4. **Agent** shows every decision with its reason and links to the public record.

Without a wallet the panel shows the sample desk, read-only.

| Screen | Address | What it is for |
|---|---|---|
| Home | [`/`](https://agroplaza.vercel.app/) | The problem, what the agent decides, why it can be trusted, how to try it |
| Today | [`/today`](https://agroplaza.vercel.app/today) | The next step, what waits for the owner's signature, key figures, what the agent did |
| Credits | [`/credits`](https://agroplaza.vercel.app/credits) | Every credit: delivered in grain, paid in cash, pending, due date; register a delivery or a cash payment |
| New credit | [`/credits/new`](https://agroplaza.vercel.app/credits/new) | Pick a client, see their file and payment record, ask the agent |
| Cash | [`/cash`](https://agroplaza.vercel.app/cash) | Dollars and grain held; sell a credit or grain to the fund; withdraw |
| Agent | [`/agent`](https://agroplaza.vercel.app/agent) | Its objective, limits and account, and every decision with its reason |
| Docs | [`/docs`](https://agroplaza.vercel.app/docs) | Agent, Hedera services, deployment, scope |

The interface is in English and Spanish (switch at the top right). Internal names in the code, the contract and the record are in Spanish; the glossary above maps them.

## Five-minute walkthrough

The whole product in eight scenes, in the order of the demo video. Everything happens on Hedera testnet, from the live app, in English (the EN / ES switch is at the top right).

**To reproduce it**

- Use a wallet that has never opened a desk. Open the desk at least 15 minutes before recording scene 5: the opening book has one maize credit, 85% delivered, that falls due 15 minutes after the desk is created, and the agent can only settle it after that.
- Each agent run takes up to a minute; the screen shows its stages while it works.
- Keep HashScan open in a second tab on the agent account and on the desk's topic (both linked from the **Agent** screen).

| # | Time | On screen | What to say |
|---|---|---|---|
| 1 | 0:00–0:30 | Landing page: headline, then "The problem" cards | A supplier of farm inputs in Bolivia sells today and is paid at harvest, in grain. Who gets credit and on what terms is decided from memory; terms are the same for everyone; the money is stuck until harvest. We built this with someone who runs that desk for a living |
| 2 | 0:30–0:55 | Connect wallet → "Open my desk" → the **Today** screen with the guided steps and the four figures | Each supplier gets their own contract on Hedera, owned by their wallet. The server never holds the owner's key. An AI agent with its own Hedera account works this book inside limits written in the contract |
| 3 | 0:55–1:55 | **Credits → New credit**. Pick the large contractor; point at the client file and its source labels; ask for US$ 25,000 at 90 days; the decision card | The agent reads the client's history, what they already owe, the supplier's free capital and the live grain price. It decides the amount and the terms itself: here it cuts the request to the per-client limit and sets a low margin because this client has five settled campaigns. Then show a second request for the client with a debt in the registry: refused, with the reason |
| 4 | 1:55–2:35 | **Today**: the "waiting for your signature" card with all terms → Approve → sign in the wallet → the credit appears in **Credits** | That amount is above what the agent may commit alone, and that limit is enforced by the contract, not by the prompt. So the agent can only propose; the owner signs. This is the guardrail: spending limit plus human approval for large moves |
| 5 | 2:35–3:25 | **Credits**: register a delivery (or a cash payment) for a client → **Today → Review now** → the decision "Closed the overdue credit… rolled the shortfall" → the rolled balance in **Credits** | A client delivered 85% of their grain. The agent settles the due credit and, because they passed their threshold, rolls the shortfall to the next campaign with the surcharge agreed up front. In the same review it decided to hold the maize it received, because the price is under its three-month average: waiting is a decision, and it is recorded |
| 6 | 3:25–4:00 | **Cash**: what the fund pays for each credit → "Sell to the fund" → sign | When the supplier needs cash before harvest, a credit can be sold to the buyers' fund at a discount for the days left. The agent weighs this too: it sells only when what the freed capital earns beats the discount |
| 7 | 4:00–4:40 | **Agent** screen: limits, the list of decisions with reasons → click "Public record" → HashScan topic message → agent account's transactions | Every decision, every refusal, and every time a limit stopped the agent is written to Hedera Consensus Service with its reason and its numbers. Nobody can edit it. This is the audit trail: you can see not only what the agent did but why |
| 8 | 4:40–5:00 | The architecture diagram from this README, or the landing page's "Why it can be trusted" | An agent that makes credit decisions a person used to make by eye, executes them on Hedera, cannot exceed what the owner allowed, and leaves a public reason for each one |

**The three things the walkthrough shows** (they are what the prize judges): the agent *decides* (different clients get different answers and terms, and it explains why); the agent *acts* (its own account signs real transactions, shown on HashScan); the agent is *bounded* (contract limits, owner signature, public record).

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

### Deploying

On a host such as Vercel, set six variables and nothing else: `HEDERA_ACCOUNT_ID`, `HEDERA_PRIVATE_KEY`, `AGENT_PRIVATE_KEY`, `SILO_PRIVATE_KEY`, `ANTHROPIC_API_KEY`, `SESSION_SECRET`. Do not set `AGROPLAZA_DEMO` there: it opens the agent's routes to anyone. The contracts are already deployed and their addresses are in [`src/lib/chain/deployment.json`](src/lib/chain/deployment.json), so a deployment needs no script run. The operator account pays about 11 HBAR for each desk a visitor opens and stops opening desks below 30 HBAR.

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
| Browser EVM wallets | Social login and Hedera-native wallets, for owners who have never used a wallet |
| The supplier funds the credit and can sell it to a test fund | A real pool that buys credits, so suppliers are paid on the day of the sale |
| Test dollar | Cash-out to bolivianos |

## How we used AI

AI tools were used as coding and research assistants. What they produced, and what a person decided or checked, is recorded per contributor in [`docs/ai-usage.md`](docs/ai-usage.md); see [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Solidity · ethers · Hedera Agent Kit · Hiero SDK · LangChain · Claude
