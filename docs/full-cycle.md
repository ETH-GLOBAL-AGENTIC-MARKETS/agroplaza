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
| **Silo** | Receives the grain, holds it and certifies quantity and quality. Its record of a delivery is what mints the tokens | It is not the bank, and it does not have to buy the grain |
| **Agent** | Assesses the producer, sets the line, locks the price, applies the surcharge on a missed delivery | It does not have the last word on large amounts |
| **Wallet layer** | Sign-in, signatures, producer identity, sponsored network fees | It gives no credit and mints no tokens |
| **Grain buyer** | A crusher, an exporter or a silo that buys. Deposits digital dollars in the buyers' fund and receives grain tokens | It gives no credit |

### Is the silo the bank?

No. In Brazil, where this model moves a large share of farm inputs, the input supplier gives the credit: it hands over the goods and receives a promise of grain. Since the supplier wants cash and not grain, it assigns that promise to a grain buyer, who pays it.

In AgroPlaza the silo does what silos in Santa Cruz already do: it holds the grain and certifies what was delivered. The cash comes from the grain buyers, through the buyers' fund described below.

### How silos operate in Santa Cruz

Both models exist, depending on who owns the silo.

- **Silos that buy.** Crushers and trading companies run their own collection centres and buy the grain they receive: [FINO](https://ibce.org.bo/noticias-detalle.php?idNot=448), [IASA](https://www.iasa-sa.com/contacto/), [Nutrioil](https://nutrioil.com.bo/nutrioil-agribusiness/).
- **Silos that store for a fee.** [EMAPA](https://www.agendaminera.com/actualidad/sociedad/emapa-firma-convenio-para-facilitar-a-productores-de-santa-cruz-el-acceso-a-su-planta-de-almacenamiento-de-granos-en-san-pedro/) gives producers access to its plant at its current rates. [Incer](https://incersrl.com/) does both: it buys and sells, and offers cleaning, drying and storage.

Which model is more common, and what storage and drying cost, was not found in public sources. AgroPlaza works with both: every silo holds and certifies, and a silo that also buys takes part as a grain buyer.

### Where does the money come from?

There are two moments.

**The credit**, before the harvest, comes from the input supplier, exactly as it works now.

**The cash**, after delivery, comes from the grain buyers. They are the ones who were going to pay for the grain anyway.

- Buyers deposit digital dollars in a **buyers' fund** and bid the reference price.
- Whoever holds grain tokens swaps them there for digital dollars at any time. The supplier does not negotiate with anyone and does not depend on a single silo.
- The buyer ends up with the tokens. Returning them to a silo releases the grain, and the tokens are burned.

That last step is what gives the token its value: one token can always be turned into one tonne at a silo.

The next phase *(proposal)* is an open market on a Hedera exchange, with the agent keeping its price near the reference. A second pool, where investors buy promises at a discount so the supplier is paid on the day of the sale, is further out.

## What backs the producer

A silo does not need to certify each farmer. Four different things are checked, each by the party that can vouch for it.

1. **Who they are.** Verified once by the wallet layer. It holds for every silo and every supplier in the network.
2. **Whether they carry bad debt.** Before opening a line, the agent checks the producer's ID or tax number against the public registry of debts in execution and written off, kept by ASFI, Bolivia's financial regulator. Suppliers already run this check by hand. The agent records only the outcome and the date: the number is used once, is not stored, and never goes on the public record. The registry covers debts with regulated financial entities; debts between a producer and a supplier are what the shared record below adds. The producer agrees to the check when asking for the line. The rule has no middle ground: a debt in the registry means no line; a clean result lets the sum go ahead; and if the registry does not answer, the agent does not approve and tries again. It never approves for lack of an answer. The registry answers with a dated report that carries an authorisation number and either a table of debts by entity (in execution, written off, total) or the line "no debts were found in the period consulted". The agent approves only on that explicit line. The report covers a closed month, so it runs a few weeks behind, and it does not say whether the number belongs to a real person: that comes from the identity check in the wallet layer. The rules for automated use of the registry are still to be reviewed before a pilot.
3. **What they promised.** Written to a record everyone can read. Before giving more credit, any supplier sees how much of that harvest is already pledged. This is the reason for a shared record: it stops the same harvest from being pledged twice.
4. **What they delivered.** Certified by the silo. The producer can deliver at any silo in the network; on delivery, the silo sees the open promises and the promised grain is set aside automatically.

### The main risk

In Brazil the main documented risk is diversion: the producer sells the grain elsewhere. A token does not prevent that. What reduces it:

- **A network of silos.** The more silos in an area take part, the fewer places there are to divert to.
- **History.** Delivering raises the next credit line; missing a delivery lowers it with every supplier at once.
- **Surcharge.** The debt does not disappear. It rolls to the next campaign and grows by a rate agreed in advance.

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
| 7 | Each party swaps its tokens for digital dollars, or keeps them | Supplier, producer | Swap against the buyers' fund, at the reference price |
| 8 | The buyer returns tokens to a silo and takes the grain | Buyer, silo | Tokens are burned |

## What the producer owes

*(decision by the team)*

The debt is written in grain, not in dollars. On the day of the sale the agent turns the amount into tonnes at the reference price, plus the margin, and that number does not change afterwards.

- A US$ 3,000 purchase with soy at US$ 372 becomes a promise of 9 tonnes: 8.06 to cover the amount, and the margin on top.
- On delivery the supplier receives the 9 tonnes, whatever the price is that day.
- The producer knows from the first day exactly how much grain is owed. The supplier carries the price risk, up or down, and the margin is what it charges for the credit.
- There is no interest during the season. A surcharge applies only when a delivery is missed or falls short; see below.

## How the agent locks the price

Because the tonnes are fixed, a price lock fixes what that grain will be worth in dollars. It secures what the supplier collects.

The rule runs on real Chicago closes:

- It compares each close with its 20-day average.
- If the close is 3% or more above that average, it locks a quarter of the promised grain.
- It waits at least 30 trading days between two locks.

The code is in [`src/lib/agent.ts`](../src/lib/agent.ts), function `fijaciones`. Every lock shown on the price chart follows this rule on the real series.

**What the comparison shows.** The agent view compares the average of the locked closes with the average close from March to May, the harvest months. On the last twelve months of soy, the rule came out level with selling at harvest: about 0.1% below. The app shows that number as it is. The rule is not there to beat the market: it secures what the supplier collects. The debt is fixed in tonnes on the day of the sale, so each lock fixes what a quarter of that grain will be worth in dollars, with a rule anyone can read. The thresholds are parameters to tune against more seasons of data.

## If the producer does not deliver

*(decision by the team)*

The rule is written before anything goes wrong, so the supplier does not carry the risk of negotiating after the fact and the producer knows the cost from the first day.

- **The surcharge is fixed when the promise is created.** The supplier sets it, under a cap written in the contract, and the producer sees it before buying. The app uses 8% as a sample value.
- **It applies on its own.** At the due date, the tonnes that are missing roll to the next campaign with the surcharge. A producer who delivers part of the grain pays it only on what is missing.
- **No new credit, at any supplier, until the balance is settled.** Every supplier in the network sees it.
- **Nobody changes the rule after the fact.** Neither the supplier nor the agent can raise, waive or renegotiate it once the promise exists. That is what makes the promise worth the same to whoever holds it.
- **The agent computes it and records it with its reason.**

There is no interest during the campaign: the surcharge exists only for a missed or short delivery.

### Field supervisors *(next step)*

Suppliers in Santa Cruz rely on people who visit their clients' fields during the campaign to know roughly how much each one will deliver. A signed report of each visit, written to the public record, would let the agent adjust a credit line with what was seen in that field, raise a warning before the due date, and tell a bad harvest from a diverted one with evidence. Who these supervisors report to and what they note down is still to be confirmed.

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
- The local soy price is our own estimate, not an official quote. A Bolivian analyst, quoted by El Post in January 2026, describes the local formula as Chicago minus a logistics discount of US$ 80 to 100. We use the midpoint, 90. The article does not state the unit of the discount; we read it as per tonne. A quote from a local buyer or a growers' association would replace this line.
- No freight discount is documented for corn or wheat, so the Chicago close is used as is.
- Sorghum is not shown. Its Chicago contract dates from August 2026 and has almost no history yet.
- The closes are the front-month CBOT contracts (`ZS=F`, `ZC=F`, `ZW=F`), read from Yahoo Finance's public chart endpoint, which is unofficial. It is suitable for a hackathon; production needs a licensed source.
- The app bundles one year of real closes and refreshes them through [`src/app/api/precios/route.ts`](../src/app/api/precios/route.ts).

## What is built now and what comes next

| Piece | Now | Later |
|---|---|---|
| Identity and sign-in through the wallet layer | ✔ | |
| Credit line set by the agent | ✔ | |
| Credit check against the public debt registry | ✔ | |
| Harvest promise | ✔ | |
| Sale entered by the supplier, by amount | ✔ | |
| Price locks in tranches | ✔ | |
| Delivery at any silo in the network | ✔ | |
| Grain tokens and automatic split | ✔ | |
| Swap of tokens for digital dollars, against a buyers' fund | ✔ | |
| Withdrawal of grain by returning tokens | ✔ | |
| Automatic surcharge on a missed or short delivery | ✔ | |
| Field supervisor reports | | ✔ |
| Price chart with real data | ✔ | |
| Open market for the token on a Hedera exchange | | ✔ |
| Pool that buys promises | | ✔ |
| Harvest insurance | | ✔ |
| Cash-out to bolivianos by QR | | ✔ |
| Supplier catalogue and stock | | ✔ |

## To validate with people in the trade

1. When a supplier gives credit at the start of the harvest, what is signed: a note, a contract, nothing?
2. What happens today to a client who does not pay at the end of the harvest?
3. Would silos hold grain in favour of a third party? Do they do it today, and what do they charge for storage?
4. What price closes a soy sale at a grain elevator in Santa Cruz?
5. Which discounts does the silo apply for moisture and quality?
6. Are harvest contractors paid in grain or in cash?

## Sources

- How input barter works in Brazil, who funds it and the diversion risk: [TerraMagna](https://terramagna.com.br/blog/barter-sem-misterios/), [Trade Cavalcanti](https://www.tradecavalcanti.com.br/publicacoes/barter-no-agronegocio-como-funciona-o-contrato-e-os-cuidados), [legal structure](https://giovannaamachado.jusbrasil.com.br/artigos/827100635/operacoes-de-barter-do-agronegocio-brasileiro-e-sua-estruturacao-juridica)
- The delivery-promise instrument, its guarantees and its registration: [JusRural](https://jusrural.com.br/artigos/cedula-produto-rural-cpr-tipos-garantias-registro-execucao-lei-8929/), [Traive](https://traive.com.br/en/blog/mercado-agricola/cpr-cedula-de-produto-rural/)
- Grain-backed tokens and their limits: [Morning Ag Clips](https://www.morningagclips.com/commodity-tokens-and-warehouse-receipts-digitising-an-old-instrument/)
- Local soy price as Chicago minus freight: [El Post](https://elpost.com.bo/2026/01/12/cae-el-precio-internacional-de-la-soya-pero-tendra-leve-impacto-en-el-agro-boliviano/)

The sources on Brazil are articles by law firms and consultancies, not statute text. They explain the model; they are not legal advice. Bolivian regulation was not researched.
