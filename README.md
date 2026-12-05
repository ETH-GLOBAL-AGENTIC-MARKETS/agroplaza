# AgroPlaza

A producer takes the part or input when they need it and pays with the harvest. When the grain reaches the silo, each tonne becomes a token and the reserved tokens move to the input supplier on their own. An agent works out how much grain backs the purchase, locks the price in tranches and records every decision, with its reason, on Hedera.

In Santa Cruz, Bolivia, this credit already exists: producers order at the start of the harvest and pay when they deliver it. AgroPlaza writes it into a contract so collection depends on no one.

Built at ETHGlobal Agentic Markets.

| | |
|---|---|
| Repository | https://github.com/ETH-GLOBAL-AGENTIC-MARKETS/agroplaza |
| Live app | Not published yet |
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

1. **Order.** The producer tells the agent what they need and which grain they pay with.
2. **Quote.** The agent works out the tonnes that back the purchase and explains the number.
3. **Approve.** The input supplier signs the agreement. Large amounts always wait for that signature.
4. **Lock the price.** The agent locks the price in tranches and records the reason for each decision.
5. **Deliver.** The silo records the tonnes. One token is minted per tonne and the contract splits them: the reserved part to the supplier, the rest to the producer.

Reserved tonnes = (purchase value ÷ reference price) × (1 + margin).

| Decision | When | What it does |
|---|---|---|
| PROPOSES | The estimated grain covers the purchase with margin | Creates the agreement, ready for approval |
| LOCKS | The price is above its recent average | Locks the price for a tranche of the reserved grain |
| WAITS | The price fell and the trend is still upward | Does not lock. Records the reason |
| ASKS TO SIGN | The agreement exceeds the cap set in the contract | Prepares the transaction and waits for the supplier |
| REJECTS | The grain needed exceeds the estimated harvest | Creates nothing and suggests splitting the purchase |

## Architecture

```mermaid
flowchart LR
  P[Producer] --> APP[AgroPlaza app]
  C[Input supplier] --> APP
  S[Silo] --> APP
  APP --> AG[Barter agent<br/>Hedera Agent Kit]
  F[Price sources<br/>EMAPA · ANAPO] --> AG
  AG --> K[Barter contract<br/>EVM]
  AG --> H[Public record<br/>HCS]
  K --> T[Grain token<br/>HTS]
  ENS[ENS names] -.-> APP
```

The agent proposes and executes within the caps written in the contract. Anything above them comes back as an unsigned transaction for the input supplier to approve.

---

## Hedera: the agent and the barter contract

### What is used

| Product | Used for | Status |
|---|---|---|
| Smart Contract Service (EVM) | Barter contract: agreements, price locks, delivery and split | In progress |
| Token Service (HTS) | Grain token: one unit per tonne stored in the silo | In progress |
| Consensus Service (HCS) | Reference price and agent decisions, each with its reason | In progress |
| Agent Kit | The agent acts within caps; large moves go back for a human signature | In progress |
| x402 | Selling the reference price per query to other agents | Planned |

### Code

| What | Where |
|---|---|
| Quote calculation | [`src/lib/agent.ts`](src/lib/agent.ts) |
| Contract and record reads | [`src/lib/data.ts`](src/lib/data.ts) |
| Deployed identifiers | [`src/lib/docs.ts`](src/lib/docs.ts) |

### Requirements

| Hedera asks for | Where we meet it |
|---|---|
| An agent that decides and executes at least one DeFi action on testnet or mainnet | To be completed on deployment |
| Public repository with a README: setup, architecture and how the agent decides | This document |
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
| Link to a working live demo | Not published yet |

---

## Deployment

| Component | Type | Network | Identifier |
|---|---|---|---|
| Barter contract | EVM contract | Hedera testnet | Not deployed yet |
| Soy token | HTS token | Hedera testnet | Not deployed yet |
| Price record | HCS topic | Hedera testnet | Not deployed yet |
| Decision record | HCS topic | Hedera testnet | Not deployed yet |
| Agent account | Account | Hedera testnet | Not deployed yet |
| Agent name | ENS | Sepolia | Not registered yet |

On deployment, put each identifier in `src/lib/docs.ts`: the docs page links it to the explorer.

## What is real and what is a demo

| Real | Demo |
|---|---|
| Reference price taken from public sources (EMAPA, ANAPO) | The price is moved by hand in the demo to show the agent reacting |
| Barter contract, grain token and records on Hedera | The grain: nobody weighs soy, the silo confirms with a button |
| Agent decisions executed and recorded on the network | The producer and the silo are demo accounts |
| A parts supplier with nearly 40 years in Santa Cruz as the first test site | The digital dollar the silo pays with is a test token |

## Repository layout

| Path | Contents |
|---|---|
| `src/app/` | Routes. Each page is thin and renders a view |
| `src/components/views/` | The content of each page |
| `src/components/landing/` | Hero, animated system diagram, calculator and docs sections |
| `src/lib/dict.ts` | Every text in the app, in English and Spanish |
| `src/lib/i18n.ts` | Language hook and number formats |
| `src/lib/data.ts` | Data layer: sample data today |
| `src/lib/agent.ts` | Conversation with the agent and quote calculation |
| `src/lib/docs.ts` | Technical facts and deployed identifiers |
| `src/lib/config.ts` | Project name, explorer and repository |
| `docs/ai-usage.md` | Record of AI usage, per contributor |

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Requires Node 20 or later.

| Route | For |
|---|---|
| `/` | Home: how it works and the four actors |
| `/docs` | Technical docs: agent, sponsors, deployment and scope |
| `/productor` | Producer: chat with the agent, agreements and grain |
| `/insumos` | Input supplier: approve agreements, reserved grain |
| `/silo` | Silo: record deliveries and see the split |
| `/agente` | Agent: reference price, decisions, income and costs |

The app opens in English. The EN / ES switch in the header changes every text to Spanish and the choice is remembered on the device.

### Where each part connects

| File | What to connect |
|---|---|
| `src/lib/data.ts` | Contract and record reads. Set `esDemo` to `false` once connected |
| `src/lib/agent.ts` | `pedirPropuesta`: the conversation with the agent |
| `src/components/aprobar-lista.tsx` | The input supplier's signature |
| `src/components/registrar-entrega.tsx` | Recording the delivery in the contract |
| `src/components/views/productor-view.tsx`, `insumos-view.tsx` | The `CUENTA` constant: the session account |

## Scope and next steps

| Today | Next step |
|---|---|
| The token is worth what the silo actually holds | Partner silos signing each delivery with their own account |
| Payments use a test digital dollar | Cash-out to bolivianos by QR |
| The soy price is derived from the international quote | Direct quotes from Santa Cruz grain elevators |
| Covers producers with their own grain | Harvest contractors, backed by what they are owed |

## How we used AI

AI tools were used as coding and research assistants. What they produced, and what a person decided or checked, is recorded per contributor in [`docs/ai-usage.md`](docs/ai-usage.md). Every pull request with AI-assisted work updates that file; see [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · motion · lenis
