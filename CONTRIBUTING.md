# Contributing

## Pull requests

- Work on a branch and open a pull request into `main`.
- Fill in the pull request template. The AI usage box is required.
- `npm run lint` and `npm run build` must pass.

## Recording AI usage

If your pull request contains AI-assisted work, update your own section in [`docs/ai-usage.md`](docs/ai-usage.md) in the same pull request: which tool, what it produced, and what you decided or checked yourself. Reviewers do not approve a pull request with AI-assisted work that leaves that file untouched.

## Texts

Every text shown in the app lives in `src/lib/dict-en.ts` and `src/lib/dict-es.ts`. Add the English key first; the project does not compile until the Spanish one exists.

## Deployments

When a contract, token or topic is deployed, put its identifier in `src/lib/docs.ts` and update the tables in the README.
