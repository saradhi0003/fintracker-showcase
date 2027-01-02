# FinTracker

A private personal finance analyzer that turns uploaded statements into categorized transactions, remembered fixes, cash flow, and net worth. This repository is a **public-safe showcase**: a static browser demo on synthetic sample data.

[![CI](https://img.shields.io/github/actions/workflow/status/saradhi0003/fintracker-showcase/ci.yml?branch=main)](https://github.com/saradhi0003/fintracker-showcase/actions)
[![License: MIT](https://img.shields.io/github/license/saradhi0003/fintracker-showcase)](LICENSE)
[![Live demo: coming soon](https://img.shields.io/badge/demo-coming%20soon-lightgrey)](#live-demo)

## Live demo

Live demo: coming soon.

This showcase is meant to be opened locally (see [Quickstart](#quickstart)). GitHub Pages is not enabled for this repository.

![FinTracker demo overview with synthetic sample data](docs/screenshot.png)

## Walkthrough

[![Walkthrough poster](docs/demo/walkthrough-poster.png)](https://github.com/saradhi0003/fintracker-showcase/blob/main/docs/demo/walkthrough.mp4)

Recorded from the public demo (synthetic data). It shows the overview of net worth, monthly cash flow and spending by category, sample transactions, the review list, loading the built-in sample statement, and the coach answering from the sample figures.

## The idea / problem

Bank and card statements arrive as PDFs, CSVs, and spreadsheets from different institutions. Categories drift, merchant names are noisy, and a clear picture of cash, investments, assets, liabilities, and net worth takes manual work.

FinTracker is built to turn those statements into categorized transactions and one view of balances, cash flow, and net worth, then answer plain-English questions from those figures. Category fixes are remembered so the same merchant is not asked about twice.

This repository does not contain the private app. It is a public-safe showcase of the dashboard, review flow, CSV upload, and a rule-based coach, all running in the browser on synthetic sample data. There is no backend, no database, no keys, and **no real financial data**.

## Architecture

The diagram below matches the code in this repository.

```mermaid
flowchart LR
  html["index.html + styles.css"] --> ui["js/app.js"]
  data["data/sample-data.js: synthetic accounts, holdings, transactions"] --> engine["js/engine.js"]
  data --> ui
  ui --> engine
  csv["CSV upload in the browser"] --> engine
  engine --> cat["Categorize: merchant memory, then keyword rules, then review"]
  engine --> calc["Account balances, cash flow, spending, net worth"]
  engine --> coach["Rule-based coach from computed figures"]
  tests["tests/engine.test.js via npm test"] --> engine
```

High-level picture of the private app, which is not in this repository:

```mermaid
flowchart LR
  st["Statements: PDF, CSV, XLSX"] --> parse["Parser worker"]
  parse --> cat["Categorizer: merchant memory, then rules, then a model for new merchants"]
  cat --> db["Private database with row-level security"]
  fix["Your category fixes"] --> cat
  db --> app["App: web, Android, iOS"]
  app --> coach["Coach answers from your figures"]
```

## Features

What this public-safe showcase demonstrates:

- **Overview**: net worth, monthly cash flow, spending by category, accounts, investments, assets, and liabilities, all computed from synthetic sample data
- **Transactions**: searchable list with category and how it was categorized (`memory`, `rule`, or needs review)
- **Review**: merchants the categorizer could not place; save a category once and merchant memory applies it to every matching transaction
- **Upload**: load a sample CSV statement, or a local CSV with columns `date,description,amount` (negative amounts are spending). Parsing stays in the browser
- **Coach**: a rule-based demo coach that answers only from figures computed on the sample data

The private app, described at a high level in the one-pager, also covers statement parsing from PDF, CSV, and spreadsheet files, categorization that can use a model for new merchants, a private database, and an Expo app for web, Android, and iOS. Those parts are not in this repository.

| Included in this showcase | Left out or replaced |
|---|---|
| Demo of the dashboard, review flow, statement upload, and coach | Real statements, transactions, balances, holdings, and account numbers |
| Categorization chain: merchant memory, keyword rules, review | Database schema, project settings, and credentials |
| Net worth and cash-flow calculations on sample data | Production prompts, model routing, and tuned categorization logic |
| High-level architecture | Internal notes, local paths, and personal contact details |

## Quickstart

No install and no keys. Node 18 or newer is needed only for tests. Any static file server works, or open `index.html` directly.

```bash
python3 -m http.server 8080
# open http://127.0.0.1:8080
```

The same server is available as:

```bash
npm start
```

You should see the FinTracker overview with synthetic sample figures, the banner “Demo with synthetic sample data only”, and tabs for Overview, Transactions, Review, Upload, and Coach.

## Tech stack

**This demo:** plain HTML, CSS, and JavaScript; synthetic sample data in `data/sample-data.js`; Node's built-in test runner. No network calls.

**Private app (high level, not in this repo):** Expo app for web, Android, and iOS; a Python parsing and categorization worker; a private Postgres database with row-level security; optional local or hosted language models.

## Testing

```bash
npm test
```

`npm test` runs `node --test`. The suite in `tests/engine.test.js` checks that:

- sample data is deterministic and account names are labeled `Sample …`
- merchant names normalize before memory lookup
- categorization uses merchant memory, then keyword rules, then review
- a saved fix is remembered for that merchant
- transfers are excluded from spending
- net worth equals cash + investments + assets − liabilities
- the CSV parser reads signed amounts
- the coach answers from computed figures only

There is no separate lint script in `package.json`.

## Security & privacy

This repository is a public-safe showcase. It uses **synthetic sample data only**: generated accounts, merchants, holdings, and transactions. It does not include real financial data, real account numbers, API keys, or a backend.

- Demo figures are fictional. Account names start with `Sample`, and last-four values are placeholders such as `0001`.
- CSV upload is parsed in the browser. The showcase makes no network calls.
- Do not paste real statements, balances, or account numbers into issues, pull requests, or screenshots.
- The demo is an illustration of the product idea. It is not financial, investment, tax, or legal advice.

See [SECURITY.md](SECURITY.md) for how to report a vulnerability.

## Roadmap

- Keep this public-safe showcase accurate to the private app's high-level behavior
- Publish a live demo of this showcase on synthetic data (coming soon)
- Record a walkthrough of the real app for the placeholder above
- The private app's next public step, as stated on the one-pager: a public demo on synthetic data that anyone can try without an account

## One-pager

- Markdown: [docs/ONE-PAGER.md](docs/ONE-PAGER.md)
- Visual one-pager: [docs/one-pager.html](docs/one-pager.html) · [docs/one-pager.png](docs/one-pager.png)

## License

MIT. See [LICENSE](LICENSE).
