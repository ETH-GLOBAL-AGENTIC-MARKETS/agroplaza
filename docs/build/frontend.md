# Task: the supplier's app

Read `docs/build/README.md` first.

Turn the panel into the supplier's credit desk. Today it has five views of equal weight (producer, supplier, silo, buyer, agent) on sample data. It becomes one product for one user, on live data from Hedera testnet.

## You own

- `src/app/(panel)/**`
- `src/components/**` except `src/components/landing/**`
- `src/lib/config.ts`, `src/lib/dict-es.ts`, `src/lib/dict-en.ts`, `src/lib/dict.ts`, `src/lib/i18n.ts`
- `src/lib/wallet.ts`, `src/lib/estado.ts` (new)
- `src/lib/data.ts`, `src/lib/agent.ts`: delete them once nothing imports them. If the landing page still needs `calcularCupo` or similar, leave what it needs and report it.

Do not touch the landing page (`src/app/page.tsx`, `src/components/landing/**`) or `src/app/docs/**`.

## Data

- `GET /api/estado` → `EstadoChain` (`src/lib/chain/types.ts`). Poll every 15 s; after an action call `/api/estado?fresco=1`, which skips the server's short cache. Put the fetching in `src/lib/estado.ts` as a hook, in the style of `src/lib/mercado.ts`.
- `GET /api/agente/decisiones?limite=50` → `{ decisiones: DecisionRegistrada[] }`.
- `POST /api/agente/solicitudes` `{ cliente, montoUsd, plazoDias }` → `{ decisiones: Decision[] }`. Takes up to a minute: show progress.
- `POST /api/agente/tick` → `{ decisiones: Decision[] }`.
- `POST /api/demo/entrega` `{ cliente, toneladas }` → `{ tx }`.
- Client directory: `src/lib/clientes.ts`. Supplier's numbers and objective: `src/lib/proveedor.ts`. Prices: `useMercado()`.
- The agent routes are being built in parallel. Code against the shapes above; handle a 404 or 5xx with a clear message, never a crash.

Every promise, client, balance and decision on screen comes from those calls. No sample rows.

## Screens

Navigation, in this order. Route names in Spanish.

1. **Hoy** `/hoy` — the home of the panel.
   - Four figures: capital out on credit and how much is left (from `proveedor.capitalParaCredito` and the open promises the supplier still holds, valued at the reference price), cash in the contract, grain held, promises due in the next 30 days.
   - Pending signatures: every proposal with state `pendiente`, with what it does in plain words and two buttons, Approve and Reject. These sign with the wallet (see below).
   - The agent's last five decisions, each with its reason.
   - A button "Revisar ahora" that calls the tick and shows the decisions it returns.
2. **Evaluar** `/evaluar` — a credit request.
   - Pick a client from the directory, see the file (type, zone, hectares, record, registry check) and what they owe today.
   - Enter amount and term. Send.
   - Show the decision: result (grants, grants less, refuses, asks for signature), tonnes, each term with one line on what it means for the client, the reason, and the numbers it used. Link the transaction.
3. **Cartera** `/cartera` — the book.
   - Every promise: client, grain, amount, tonnes owed, delivered, pending, due date, state, price locked, whether it was ceded, and for a rolled one its surcharge and until when the early rate applies.
   - Filter by state. Rolled promises show which sale they come from.
   - Per client: capacity, pledged, blocked or not.
   - Concentration: share of the capital per client against the limit.
4. **Caja** `/caja` — cash and the fund.
   - Dollars and grain the supplier holds in the contract, with Withdraw (wallet).
   - The buyers' fund: free and reserved dollars.
   - Promises that could be ceded and what the fund would pay.
5. **Agente** `/agente` — the record.
   - The objective, the limits it works inside (`EstadoChain.parametros` and `LIMITES` in `src/lib/chain/types.ts`), its account.
   - Every decision from the topic, newest first: type, result, client, numbers, reason, time, link to the transaction and to the topic message.
   - The price chart that exists today stays here.
6. **Silo** `/silo` — one small form to certify a delivery (client, tonnes) through the demo route, clearly labelled as a demo of the silo's side.

Remove the producer and buyer views and the chat. `/` stays the landing page; its links into the panel go to `/hoy`. Redirect `/productor`, `/insumos` and `/comprador` to `/hoy`.

## Wallet

The supplier signs with an EVM wallet (MetaMask) on Hedera testnet. Use `ethers` (`BrowserProvider`) on `window.ethereum`; no other wallet library. In `src/lib/wallet.ts`:

- Connect, and switch to or add the chain: id 296, name "Hedera Testnet", RPC `https://testnet.hashio.io/api`, currency HBAR with 18 decimals, explorer `https://hashscan.io/testnet`.
- Show the connected account and whether it is the supplier's (`EstadoChain.cuentas.proveedor.evm`). Only then enable the signing buttons.
- Calls: `aprobar(id)`, `rechazar(id)`, `retirarUsd(usd)`, `retirarTokens(grano, kg)` on the contract (`deployment.json`, `trueque.abi.json`). Set `gasLimit: 1_500_000` explicitly: calls that touch tokens cannot be estimated. Convert units with `aKg` and `aMicroUsd` — import them from `src/lib/chain/lectura.ts` only if that file is safe on the client; it reads `process.env` and builds a provider, so prefer re-implementing the two one-line conversions in `wallet.ts`.
- No wallet installed, wrong account, rejected signature: say it in one plain sentence.

## Links

- Transaction: `https://hashscan.io/testnet/transaction/<hash>`
- Contract: `https://hashscan.io/testnet/contract/<id>`
- Token: `https://hashscan.io/testnet/token/<id>`
- Topic: `https://hashscan.io/testnet/topic/<id>`
- Account: `https://hashscan.io/testnet/account/<id>`

## Writing and look

- The reader is a supplier, not a developer. Plain Spanish, short sentences, numbers with units. No "promise id", "hash", "bps", "tick" on screen: say "crédito", "comprobante", "%", "revisar".
- Spanish and English both: every text in `dict-es.ts` and `dict-en.ts`.
- Keep the existing visual language: `PageHeader`, `SectionTitle`, the `Dato` figures, `etiqueta` and `titular` classes, the tokens in `globals.css`. Do not add a UI library.
- Dates as "12 mar 2027"; money as "US$ 3.000"; grain as "9,0 t".
- Loading, empty and error states for every list.
- Works at phone width.

## Checks

Run all and paste the output:

1. `npx tsc --noEmit` — no errors.
2. `npx eslint src` — no errors.
3. `npx next build --webpack` — builds.
4. Start `npx next dev --webpack -p 3210`, then `curl -s localhost:3210/api/estado | head -c 300` returns the book, and `curl -s -o /dev/null -w "%{http_code}" localhost:3210/<route>` returns 200 for `/hoy`, `/evaluar`, `/cartera`, `/caja`, `/agente`, `/silo` and a redirect for `/productor`. Stop the server afterwards.
5. `grep -rn "getPromesas\|getProductores\|esDemo" src` — nothing left that reads sample data in the panel.
