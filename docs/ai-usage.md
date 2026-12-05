# AI usage

This file records where AI tools were used in this repository, what they produced and what a person decided or checked. It is kept by the people who did the work.

## The rule

**If a pull request contains AI-assisted work, it updates this file in the same pull request.**

- Add or edit the rows under your own name. Do not describe someone else's work.
- Say which tool you used, what it produced and what you did yourself: the decision, the review, the test.
- If a pull request used no AI, say so in the pull request checklist. Nothing changes here.
- Keep it factual and short. One row per area of the code is enough.

The pull request template asks for this on every pull request.

## Dex — front end and documentation

**Tool:** Claude Code (Anthropic), used as a coding and research assistant in the terminal.

**How it was used**

| Area | What the AI did | What Dex did |
|---|---|---|
| Research | Read the sponsor prize pages and listed their requirements. Searched for existing products doing input-for-grain barter in Bolivia and neighbouring countries. | Chose the problem from first-hand knowledge of the farm parts trade. Proposed the three-party arrangement (supplier, silo, producer). Picked the prizes to apply for. |
| App scaffold and structure | Generated the Next.js project, the folder layout and the thin page / view split. | Chose the stack. Reviewed the structure before sharing it with the team. |
| Visual system (`src/app/globals.css`, `src/components/ui.tsx`) | Wrote the colour tokens, type scale and base components. | Rejected the first version (light theme, serif type) and asked for a new direction. Approved the dark theme and the typefaces. |
| Hero (`src/components/landing/hero.tsx`, `field-canvas.tsx`) | Wrote the animated wheat field and the pinned hero. | Approved it and froze it: no further changes. |
| System diagram (`src/components/landing/flow-stage.tsx`) | Wrote the animated diagram of participants, connections and steps. | Asked for this form instead of a card grid. Set the pacing over three review rounds, until each step advances as soon as its animation ends. |
| Home and docs pages (`src/components/views/`, `src/components/landing/docs.tsx`) | Wrote the sections and tables. | Cut the first long single page, moved the technical content to `/docs`, and decided what stays on the home page. |
| Role views (`src/components/views/*-view.tsx`, `agent-chat.tsx`) | Wrote the four views and the sample chat. | Defined the four actors and what each one needs to see. |
| Two languages (`src/lib/dict.ts`, `src/lib/i18n.ts`) | Wrote the English and Spanish texts and the language switch. | Decided English as the default with Spanish as a switch. |
| Sample data (`src/lib/data.ts`) | Generated the sample producers, promises and ledger. | Supplied the real-world shape: how the credit is given and repaid. |
| Credit model (`src/lib/agent.ts`, `docs/full-cycle.md`) | Researched how input barter works in Brazil and drafted the cycle: credit line, harvest promise, grain token, surcharge. Wrote the formulas and the lock rule. | Asked the questions that shaped it: who lends, what backs the producer, why the agent should set a line instead of taking part orders, what happens on a missed delivery. Chose the three design options. |
| Buyers' fund and silo custody (`src/components/operar-tokens.tsx`, `src/components/views/comprador-view.tsx`) | Looked up how silos in Santa Cruz operate, proposed the fund and wrote the swap and withdrawal screens. | Questioned why a supplier would sell tokens back to the same silo, and asked for a token that swaps for digital dollars. Chose the buyers' fund for the event and the open market as the next step. |
| Real prices (`src/lib/precios.ts`, `src/app/api/precios/route.ts`, `src/components/price-chart.tsx`) | Found a public source of Chicago closes, wrote the conversion to dollars per tonne and the chart. | Required real data instead of sample prices. |
| README and this file | Drafted the text and tables. | Reviewed and corrected them. Decides what the project claims. |

**Checks done by a person:** Dex reviewed the pages in the browser over several rounds and asked for changes each time; several AI drafts were rejected and redone.

**Not done with AI by Dex:** the product idea, the partner conversations, and the decisions on scope and prizes.

## Ale

_To be completed by Ale in the pull request that adds their work._

| Area | What the AI did | What Ale did |
|---|---|---|
| | | |

## Gauss

_To be completed by Gauss in the pull request that adds their work._

| Area | What the AI did | What Gauss did |
|---|---|---|
| | | |
