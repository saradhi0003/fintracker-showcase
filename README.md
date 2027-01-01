# FinTracker · public showcase

![FinTracker one-page overview](docs/one-pager.png)

FinTracker is a private, self-controlled personal finance analyzer. You upload bank or card statements, every transaction is categorized, fixes are remembered, and the app shows balances, cash flow and net worth, and answers plain-English questions.

This repository is a **public-safe showcase**: a static demo that runs in the browser on synthetic sample data. It has no backend, no database, no keys, and **no real financial data**.

## The problem

Statements arrive as PDFs, CSVs and spreadsheets from different banks, categories drift, and a clear picture of net worth takes manual work. FinTracker turns statements into categorized transactions and a single view of cash, investments, assets and liabilities.

## How it works

High-level only.

```mermaid
flowchart LR
  st["Statements: PDF, CSV, XLSX"] --> parse["Parser worker"]
  parse --> cat["Categorizer: merchant memory, then rules, then a model for new merchants"]
  cat --> db["Private database with row-level security"]
  fix["Your category fixes"] --> cat
  db --> app["App: web, Android, iOS"]
  app --> coach["Coach answers from your figures"]
```

## What the demo shows

- **Overview**: net worth, monthly cash flow, spending by category, accounts, investments, assets and liabilities
- **Transactions**: searchable list with category and how it was categorized
- **Review**: merchants the categorizer could not place; save a category once and merchant memory applies it everywhere
- **Upload**: load a sample CSV statement, or your own CSV (`date,description,amount`), and see it categorized in the browser
- **Coach**: a rule-based demo coach that answers only from figures computed on the sample data

## Quick start

No install and no keys. Any static file server works, or open `index.html` directly.

```bash
python3 -m http.server 8080
# open http://127.0.0.1:8080
```

Tests (Node 18 or newer):

```bash
npm test
```

## Screenshot

![FinTracker demo overview with synthetic sample data](docs/screenshot.png)

## What's in this showcase

| Included | Left out or replaced |
|---|---|
| Demo of the dashboard, review flow, statement upload and coach | Real statements, transactions, balances, holdings and account numbers |
| Categorization chain: merchant memory, keyword rules, review | Database schema, project settings and credentials |
| Net worth and cash-flow calculations on sample data | Production prompts, model routing and tuned categorization logic |
| High-level architecture | Internal notes, local paths and personal contact details |

## Tech stack

**Private app (high level):** Expo app for web, Android and iOS, a Python parsing and categorization worker, a private Postgres database, and optional local or hosted language models.

**This demo:** plain HTML, CSS and JavaScript, synthetic sample data, Node's built-in test runner. No network calls.

## License

MIT. See [LICENSE](LICENSE).
