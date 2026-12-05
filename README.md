# AgroPlaza

Buy now, pay at harvest. An agent sets a credit line backed by a producer's harvest. The producer buys parts and inputs at any partner supplier, and the debt is written as a promise of grain. When the grain reaches a silo, each tonne becomes a token and the promised tokens move to the supplier on their own. The supplier swaps them for digital dollars against a fund kept by grain buyers. The agent locks the price in tranches and records every decision, with its reason, on Hedera.

In Santa Cruz, Bolivia, this credit already exists: producers order at the start of the harvest and pay when they deliver it. AgroPlaza writes it into a contract so collection depends on no one.

Built at ETHGlobal Agentic Markets.

| | |
|---|---|
| Repository | https://github.com/ETH-GLOBAL-AGENTIC-MARKETS/agroplaza |
| How the whole cycle works | [`docs/full-cycle.md`](docs/full-cycle.md) |
| Live app | https://agroplaza.vercel.app |
| Demo video | Not published yet |
| Barter contract | Not deployed yet |
| Example transaction | Not deployed yet |

**Prizes we apply for**

| Sponsor | Prize | Section |
|---|---|---|
| Hedera | Smartest DeFi Agent | [Hedera](#hedera-the-agent-and-the-barter-contract) |
| Hedera | Most Profitable Agent | [Hedera](#hedera-the-agent-and-the-barter-contract) |
| ENS | Best Integration of AI Agents with ENSv2 | [ENS](#ens-names-for-the-agent-and-the-participants) |

## How it works

1. **Credit line.** The producer tells the agent how many hectares they farm and which crop. The agent checks the producer against the financial regulator's public registry of debts in execution, sets a line in tonnes and explains the sum.
2. **Purchase.** The producer buys at any partner supplier. The supplier enters only the amount; that creates a harvest promise.
3. **Price lock.** The debt is fixed in tonnes on the day of the sale. During the season the agent locks, in tranches, the dollar price of that grain, so the supplier knows what it will collect. Each decision is recorded with its reason.
4. **Delivery.** The producer delivers at any silo in the network. One token is minted per tonne and the contract splits them: the promised part to the supplier, the rest to the producer.
5. **Swap.** Grain buyers keep digital dollars in a fund and bid the reference price. Whoever holds tokens swaps them there, or keeps them. The buyer returns the tokens to a silo and takes the grain.

Silos take part as they operate today: they hold the grain and certify each delivery. A silo that also buys grain bids in the fund like any other buyer.

There are two instruments. The **harvest promise** is a debt and exists before the harvest. The **grain token** is real grain and exists after delivery. Delivery turns one into the other. The full reasoning is in [`docs/full-cycle.md`](docs/full-cycle.md).

```
expected harvest  = hectares × expected yield
line in tonnes    = expected harvest × pledgeable share − open promises
line in dollars   = line in tonnes × reference price ÷ (1 + margin)
```

| Decision | When | What it does |
|---|---|---|
| APPROVES | The credit check is clean and the expected harvest covers the line, within the cap | Opens the credit line |
| LOCKS | The close is 3% or more above its 20-day average | Locks the price for a quarter of the promised grain |
| WAITS | The close is under that mark, or it locked less than 30 days ago | Does not lock. Records the reason |
| ASKS TO SIGN | The line is above the cap written in the contract | Prepares the transaction and waits for a person |
| SURCHARGES | A promise is past due, or the delivery fell short | Rolls the missing tonnes to the next campaign with the surcharge agreed in the promise |
| REJECTS | The credit check finds a debt, a promise is past due, or the harvest is fully pledged | Opens no new credit, at any supplier, until it is settled |

## Real prices

Grain prices in the app are real: one year of daily Chicago futures closes for soy, corn and wheat, converted to US dollars per tonne. The lock rule runs on that series, so every lock on the chart and every lock in the agent's decision list follows the rule on real data.

- The reference price for soy is the Chicago close minus US$ 90 of freight, an estimate inside the documented range of 80 to 100.
- Corn and wheat use the Chicago close as is: no freight discount is documented for them.
- The app bundles a snapshot of real closes and refreshes it through `/api/precios`.
- The series comes from a public, unofficial market data endpoint. Production needs a licensed source.

## Architecture

```mermaid
flowchart LR
  P[Producer] --> APP[AgroPlaza app]
  B[Grain buyer] --> APP
  C[Input supplier] --> APP
  S[Silo] --> APP
  APP --> AG[Barter agent<br/>Hedera Agent Kit]
  F[Chicago closes] --> AG
  AG --> K[Barter contract<br/>EVM]
  AG --> H[Public record<br/>HCS]
  K --> T[Grain token<br/>HTS]
  T <--> BF[Buyers' fund<br/>EVM + digital dollar]
  ENS[ENS names] -.-> APP
```

The agent proposes and executes within the caps written in the contract. Anything above them comes back as an unsigned transaction for a person to approve.

---

## Hedera: the agent and the barter contract

### What is used

| Product | Used for | Status |
|---|---|---|
| Smart Contract Service (EVM) | Barter contract: credit lines, promises, price locks, delivery and split. Buyers' fund: swap of grain tokens for digital dollars | In progress |
| Token Service (HTS) | Grain token: one unit per tonne stored in the silo. Test digital dollar for the fund | In progress |
| Consensus Service (HCS) | Reference price and agent decisions, each with its reason | In progress |
| Agent Kit | The agent acts within caps; large moves go back for a human signature | In progress |
| x402 | Selling the reference price per query to other agents | Planned |

### Code

| What | Where |
|---|---|
| Credit line formula | [`src/lib/agent.ts`](src/lib/agent.ts), `calcularCupo` |
| Lock rule on the real series | [`src/lib/agent.ts`](src/lib/agent.ts), `fijaciones` |
| The lock rule measured against selling at harvest | [`src/lib/agent.ts`](src/lib/agent.ts), `comparar` |
| Price source and conversion | [`src/app/api/precios/route.ts`](src/app/api/precios/route.ts), [`src/lib/precios.ts`](src/lib/precios.ts) |
| Contract and record reads | [`src/lib/data.ts`](src/lib/data.ts) |
| Deployed identifiers | [`src/lib/docs.ts`](src/lib/docs.ts) |

### Requirements

| Hedera asks for | Where we meet it |
|---|---|
| An agent that decides and executes at least one DeFi action on testnet or mainnet | To be completed on deployment |
| Reacts to live data | Real Chicago closes drive the reference price and the lock rule |
| Guardrails such as spending limits or human approval | Cap on the line the agent can open alone; above it a person signs |
| Public repository with a README: setup, architecture and how the agent decides | This document and [`docs/full-cycle.md`](docs/full-cycle.md) |
| Demo video of five minutes or less | Not published yet |
| The agent's own account, which earns and spends (Most Profitable Agent) | To be completed on deployment |
| Revenue and cost ledger viewable on HashScan (Most Profitable Agent) | To be completed on deployment |

---

## ENS: names for the agent and the participants

Every participant and the agent get a subname under the project name. The agent's name publishes what it does, how to reach it, the accounts it operates and how it wants to be paid.

| Standard | Used for | Status |
|---|---|---|
| ENSv2 · subnames | One name per participant and per agent | Planned |
| ENSIP-25 | Link to the agent's identity registry entry | Planned |
| ENSIP-26 | Agent description and where to reach it | Planned |
| ENSIP-28 | Accounts it operates, with signed consent | Planned |
| ENSIP-31 | Asset and chain it prefers to be paid in | Planned |

### Requirements

| ENS asks for | Where we meet it |
|---|---|
| ENS improves the agent's identity or discoverability | To be completed |
| Names registered on Sepolia or Mainnet that resolve | To be completed |
| Functional demo, no hard-coded values | To be completed |
| Link to a working live demo | https://agroplaza.vercel.app |

---

## Deployment

| Component | Type | Network | Identifier |
|---|---|---|---|
| Barter contract | EVM contract | Hedera testnet | Not deployed yet |
| Soy token | HTS token | Hedera testnet | Not deployed yet |
| Buyers' fund | EVM contract | Hedera testnet | Not deployed yet |
| Test digital dollar | HTS token | Hedera testnet | Not deployed yet |
| Price record | HCS topic | Hedera testnet | Not deployed yet |
| Decision record | HCS topic | Hedera testnet | Not deployed yet |
| Agent account | Account | Hedera testnet | Not deployed yet |
| Agent name | ENS | Sepolia | Not registered yet |

On deployment, put each identifier in `src/lib/docs.ts`: the docs page links it to the explorer.

## What is real and what is a demo

| Real | Demo |
|---|---|
| Grain prices: daily Chicago futures closes, in US dollars per tonne | The freight discount for soy is an estimate; corn and wheat use Chicago as is |
| The lock rule runs on those real closes; every lock on the chart follows it | Yields per hectare are sample values, pending zone averages |
| Barter contract, grain token and records on Hedera | The grain: nobody weighs soy, the silo confirms with a button |
| A parts supplier with nearly 40 years in Santa Cruz as the first test site | Producers, buyers, promises and the agent's ledger are sample accounts |
| | The credit check in the chat returns a sample result; the query to the registry is not connected. To see each outcome, a number ending in 999 comes back with a debt and one ending in 000 gets no answer |

**One result worth stating.** Over the last twelve months of soy, the lock rule came out level with selling everything at harvest, about 0.1% below. The agent view shows that number as it is. The rule is not there to beat the market: it secures what the supplier collects. The debt is fixed in tonnes on the day of the sale, so each lock fixes what a quarter of that grain will be worth in dollars, with a rule anyone can read. What the project adds is credit that collects itself. The thresholds are parameters to tune against more seasons.

## Repository layout

| Path | Contents |
|---|---|
| `src/app/` | Routes. Each page is thin and renders a view |
| `src/app/api/precios/route.ts` | Real Chicago closes, in US dollars per tonne |
| `src/components/views/` | The content of each page |
| `src/components/landing/` | Hero, animated system diagram, credit line calculator and docs sections |
| `src/components/price-chart.tsx` | Price chart with the agent's locks |
| `src/lib/agent.ts` | The agent's rules: credit line, price locks, comparison |
| `src/lib/precios.ts`, `src/lib/mercado.ts` | Price series, reference price and the hook that refreshes it |
| `src/lib/data.ts` | Data layer: sample accounts and promises today |
| `src/lib/dict-en.ts`, `src/lib/dict-es.ts` | Every text in the app, in English and Spanish |
| `src/lib/docs.ts` | Technical facts and deployed identifiers |
| `docs/full-cycle.md` | The whole cycle: who lends, what backs the producer, what the agent decides |
| `docs/ai-usage.md` | Record of AI usage, per contributor |

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Requires Node 20 or later.

| Route | For |
|---|---|
| `/` | Home: how it works, real prices and the five actors |
| `/docs` | Technical docs: agent, sponsors, deployment and scope |
| `/productor` | Producer: ask for a credit line, see promises and grain, swap tokens |
| `/insumos` | Input supplier: record a sale, swap tokens, see promises in its favour |
| `/silo` | Silo: record deliveries, see the split and the grain in custody |
| `/comprador` | Grain buyer: the buyers' fund, the bid and grain withdrawal |
| `/agente` | Agent: price chart, decisions, comparison, income and costs |

The app opens in English. The EN / ES switch in the header changes every text to Spanish and the choice is remembered on the device.

### Where each part connects

| File | What to connect |
|---|---|
| `src/lib/data.ts` | Contract and record reads. Set `esDemo` to `false` once connected |
| `src/lib/agent.ts` | `pedirCupo`: the conversation with the agent |
| `src/components/registrar-venta.tsx` | Creating the promise in the contract |
| `src/components/registrar-entrega.tsx` | Recording the delivery in the contract |
| `src/components/operar-tokens.tsx` | Swapping tokens against the buyers' fund, and withdrawing grain |
| `src/components/views/productor-view.tsx`, `insumos-view.tsx`, `comprador-view.tsx` | The `CUENTA` constant: the session account |

## Scope and next steps

| Today | Next step |
|---|---|
| The supplier funds the credit, as it does today | A pool that buys promises, so suppliers are paid on the day of the sale |
| Tokens swap for digital dollars at the reference price, against a buyers' fund | An open market on a Hedera exchange, with the agent keeping its price near the reference |
| A grain token is worth what the silo actually holds | Partner silos signing each delivery with their own account |
| A missed delivery rolls to the next campaign with a surcharge fixed in advance | Harvest insurance that covers the promise when the weather fails |
| Payments use a test digital dollar | Cash-out to bolivianos by QR |

## How we used AI

AI tools were used as coding and research assistants. What they produced, and what a person decided or checked, is recorded per contributor in [`docs/ai-usage.md`](docs/ai-usage.md). Every pull request with AI-assisted work updates that file; see [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · motion · lenis
