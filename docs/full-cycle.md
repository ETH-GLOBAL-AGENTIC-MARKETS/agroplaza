# The full cycle

How AgroPlaza works from the first request for credit to the moment the grain pays the debt: who lends, what backs the producer, what the agent decides and what happens when a delivery is missed.

Items marked *(proposal)* are design choices by the team, not verified facts about how the trade works today.

## Two instruments, not one

| | **Harvest promise** | **Grain token** |
|---|---|---|
| When it exists | Before the harvest | After delivery to a silo |
| What it is | A commitment to deliver tonnes | One tonne stored in a silo |
| What it represents | A debt | Grain that exists |
| Who originates it | The agent, through the credit line | The silo, by recording the delivery |
| Risk | The harvest does not arrive | The grain is not in the silo |

Credit lives in the promise. Tokenisation lives in the grain token. Delivery turns one into the other.

AgroPlaza is not a grain tokeniser. Tokenising is the last step. What it does is give credit backed by a harvest and collect it automatically.

## Who does what

| Actor | Role | What it is not |
|---|---|---|
| **Producer** | Asks for a credit line, buys, delivers grain | — |
| **Input supplier** | Gives the credit, in goods, as it does today | It does not publish its stock |
| **Silo** | Receives the grain, certifies quantity and quality, mints the tokens | It is not the bank |
| **Agent** | Assesses the producer, sets the line, locks the price, applies surcharges | It does not have the last word on large amounts |
| **Wallet layer** | Sign-in, signatures, producer identity, sponsored network fees | It gives no credit and mints no tokens |
| **Grain buyer** | Buys the tokens: the silo itself, a crusher, an exporter | — |

### Is the silo the bank?

No. In Brazil, where this model moves a large share of farm inputs, the input supplier gives the credit: it hands over the goods and receives a promise of grain. Since the supplier wants cash and not grain, it assigns that promise to a grain buyer, who pays it.

In AgroPlaza the silo does two things: it certifies what was delivered, and it can buy the tokens, which is how the supplier ends up with cash.

### Where does the liquidity come from?

Today, from the input supplier, exactly as it works now. No pool is needed.

A pool is the next phase *(proposal)*: investors, who may be silos, crushers or third parties, buy promises at a discount so the supplier is paid on the day of the sale instead of at harvest.

## What backs the producer

A silo does not need to certify each farmer. Three different things are certified by three different parties.

1. **Who they are.** Verified once by the wallet layer. It holds for every silo and every supplier in the network.
2. **What they promised.** Written to a record everyone can read. Before giving more credit, any supplier sees how much of that harvest is already pledged. This is the reason for a shared record: it stops the same harvest from being pledged twice.
3. **What they delivered.** Certified by the silo. The producer can deliver at any silo in the network; on delivery, the silo sees the open promises and the promised grain is set aside automatically.

### The main risk

In Brazil the main documented risk is diversion: the producer sells the grain elsewhere. A token does not prevent that. What reduces it:

- **A network of silos.** The more silos in an area take part, the fewer places there are to divert to.
- **History.** Delivering raises the next credit line; missing a delivery lowers it with every supplier at once.
- **Surcharge.** The debt does not disappear. It grows.

## What the producer asks the agent for

**A credit line, not a part.** *(proposal)*

Asking the agent for a specific part would force every supplier to publish its stock and prices. Instead:

1. The producer asks for a credit line.
2. The agent assesses it and sets a line in tonnes.
3. The producer goes to any partner supplier and buys what they need.
4. The supplier enters only the amount of the sale. That draws on the line and creates the promise.

### How the line is computed

```
expected harvest  = hectares × expected yield
line in tonnes    = expected harvest × pledgeable share − open promises
line in dollars   = line in tonnes × reference price ÷ (1 + margin)
```

| Parameter | Value | Status |
|---|---|---|
| Expected yield | Soy 2.2, corn 3.5, wheat 1.5 t per hectare | Sample values, pending zone averages |
| Pledgeable share | 30%, plus 5 points per season delivered, up to 50% | Proposal |
| Margin | 11% | Proposal |
| Cap for the agent acting alone | 50 tonnes | Proposal; above it a person signs |

The code is in [`src/lib/agent.ts`](../src/lib/agent.ts), function `calcularCupo`.

## The cycle, step by step

| # | What happens | Who | On the network |
|---|---|---|---|
| 1 | The producer signs up and verifies their identity | Producer, wallet layer | Account on Hedera |
| 2 | Asks for a line; the agent sets it | Agent | Line recorded, with its reason |
| 3 | Buys at an input supplier | Producer, supplier | The harvest promise is created |
| 4 | During the season, the agent locks the price in tranches | Agent | Locks recorded, with their reason |
| 5 | Delivers the grain at any silo in the network | Producer, silo | Grain tokens are minted |
| 6 | The promised part goes to the supplier, the rest to the producer | Contract | Automatic split; the promise is settled |
| 7 | Each party keeps its tokens or sells them | All | Sale at the reference price |

## How the agent locks the price

The rule runs on real Chicago closes:

- It compares each close with its 20-day average.
- If the close is 3% or more above that average, it locks a quarter of the promised grain.
- It waits at least 30 trading days between two locks.

The code is in [`src/lib/agent.ts`](../src/lib/agent.ts), function `fijaciones`. Every lock shown on the price chart follows this rule on the real series.

**What the comparison shows.** The agent view compares the average of the locked closes with the average close from March to May, the harvest months. On the last twelve months of soy, the rule came out level with selling at harvest: about 0.1% below. The app shows that number as it is. The rule is a first version; the thresholds are parameters to tune against more seasons of data.

## If the producer does not deliver

*(proposal)*

- The promise is not cancelled: **it rolls to the next harvest cycle with a surcharge in tonnes.**
- The surcharge is set by the supplier when the promise is created, under a cap written in the contract. The app uses 8% as a sample value.
- The agent computes it, records it with its reason and adjusts the producer's line.
- While a promise is past due, the producer gets no new credit from any supplier in the network.

Brazil has a similar rule: when the harvest falls short, the pledge extends to the following harvest.

## Insurance

| Risk | What it covers | Who it protects |
|---|---|---|
| Weather | The harvest that did not arrive | Producer and supplier |
| Price | Grain worth less than expected | Producer |
| Custody | Grain missing from the silo | Token holders |

Insurance is on the roadmap. A promise can carry a flag saying it is insured, so the agent can give a better line to an insured promise.

## Real prices

| Grain | Source | Reference price |
|---|---|---|
| Soy | Chicago futures, front month | Chicago close minus US$ 90 of freight |
| Corn | Chicago futures, front month | Chicago close |
| Wheat | Chicago futures, front month | Chicago close |

- Closes are quoted in US cents per bushel and converted to US dollars per tonne: 36.74 bushels per tonne for soy and wheat, 39.37 for corn.
- The freight discount for soy is an estimate. The documented range for Bolivia is US$ 80 to 100 per tonne.
- No freight discount is documented for corn or wheat, so the Chicago close is used as is.
- Sorghum is not shown. Its Chicago contract dates from August 2026 and has almost no history yet.
- The series comes from a public, unofficial market data endpoint. It is suitable for a hackathon; production needs a licensed source.
- The app bundles one year of real closes and refreshes them through [`src/app/api/precios/route.ts`](../src/app/api/precios/route.ts).

## What is built now and what comes next

| Piece | Now | Later |
|---|---|---|
| Identity and sign-in through the wallet layer | ✔ | |
| Credit line set by the agent | ✔ | |
| Harvest promise | ✔ | |
| Sale entered by the supplier, by amount | ✔ | |
| Price locks in tranches | ✔ | |
| Delivery at any silo in the network | ✔ | |
| Grain tokens and automatic split | ✔ | |
| Surcharge on a missed delivery | ✔ | |
| Price chart with real data | ✔ | |
| Liquidity pool that buys promises | | ✔ |
| Harvest insurance | | ✔ |
| Cash-out to bolivianos by QR | | ✔ |
| Supplier catalogue and stock | | ✔ |

## To validate with people in the trade

1. When a supplier gives credit at the start of the harvest, what is signed: a note, a contract, nothing?
2. What happens today to a client who does not pay at the end of the harvest?
3. Would silos hold grain in favour of a third party? Do they do it today?
4. What price closes a soy sale at a grain elevator in Santa Cruz?
5. Which discounts does the silo apply for moisture and quality?
6. Are harvest contractors paid in grain or in cash?

## Sources

- How input barter works in Brazil, who funds it and the diversion risk: [TerraMagna](https://terramagna.com.br/blog/barter-sem-misterios/), [Trade Cavalcanti](https://www.tradecavalcanti.com.br/publicacoes/barter-no-agronegocio-como-funciona-o-contrato-e-os-cuidados), [legal structure](https://giovannaamachado.jusbrasil.com.br/artigos/827100635/operacoes-de-barter-do-agronegocio-brasileiro-e-sua-estruturacao-juridica)
- The delivery-promise instrument, its guarantees and its registration: [JusRural](https://jusrural.com.br/artigos/cedula-produto-rural-cpr-tipos-garantias-registro-execucao-lei-8929/), [Traive](https://traive.com.br/en/blog/mercado-agricola/cpr-cedula-de-produto-rural/)
- Grain-backed tokens and their limits: [Morning Ag Clips](https://www.morningagclips.com/commodity-tokens-and-warehouse-receipts-digitising-an-old-instrument/)
- Local soy price as Chicago minus freight: [El Post](https://elpost.com.bo/2026/01/12/cae-el-precio-internacional-de-la-soya-pero-tendra-leve-impacto-en-el-agro-boliviano/)

The sources on Brazil are articles by law firms and consultancies, not statute text. They explain the model; they are not legal advice. Bolivian regulation was not researched.
