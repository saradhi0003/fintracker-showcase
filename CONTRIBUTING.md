# Contributing

Thanks for looking at the FinTracker public-safe showcase.

This repository is a static browser demo on synthetic sample data. It is not the private FinTracker app. Please keep contributions inside that boundary.

## Ground rules

- Use synthetic sample data only. Do not add real statements, transactions, balances, holdings, account numbers, or employer data.
- Do not add secrets, API keys, credentials, or private app source.
- Keep the demo free of network calls unless a change is explicitly about a public, documented demo host.
- Do not claim usage numbers, certifications, employer results, or a live demo URL that does not exist.
- Keep the existing public-safe showcase wording, synthetic-data banner, and the note that the demo is not financial, investment, tax, or legal advice.

## How to run the showcase

```bash
python3 -m http.server 8080
# open http://127.0.0.1:8080
```

Or:

```bash
npm start
```

## Tests

Node 18 or newer:

```bash
npm test
```

There is no lint script in `package.json`. CI runs `npm test` on push and pull request.

## Pull requests

1. Fork the repository and create a branch from `main`.
2. Make a focused change that stays accurate to what the code does.
3. Run `npm test` and open the demo locally if you changed the UI.
4. Fill in the pull request template.
5. Do not include real financial data in the diff, screenshots, or description.

By contributing, you agree that your contributions are licensed under the MIT License in [LICENSE](LICENSE).
