# FinTracker · one-page overview

A private personal finance analyzer · public showcase

![FinTracker one-page overview](one-pager.png)

Visual source: [one-pager.html](one-pager.html)

## What it is

FinTracker turns uploaded bank and card statements into categorized transactions, remembers your category fixes, and shows balances, cash flow, and net worth. A coach answers plain-English questions from your figures.

This repository is a public-safe showcase: a static browser demo on synthetic sample data. It has no backend, no database, no keys, and no real financial data.

## The idea

Statements arrive as PDFs, CSVs, and spreadsheets from different banks. Categories drift, and net worth takes manual work. FinTracker is meant to turn those statements into categorized transactions and a single view of cash, investments, assets, and liabilities.

## How it works in 4 steps

1. **Upload.** Statements as PDF, CSV, or spreadsheet, from web or phone.
2. **Categorize.** Merchant memory first, then rules, then a model for new merchants.
3. **Store.** A private database keeps each person's data separate.
4. **Understand.** Dashboard, net worth, and coach answers in the app.

The public-safe showcase in this repository demonstrates a lighter version of that loop in the browser: synthetic sample data, merchant memory then keyword rules then review, CSV upload, dashboard figures, and a rule-based coach.

## Key features

- Statement upload and parsing
- Categorization that learns from your fixes
- Cash flow, spending by category, and net worth
- Plain-English coach and a review screen

## Tech stack

- Expo app for web, Android, and iOS
- Python parsing and categorization worker
- Private Postgres database with row-level security
- This repo: a browser demo on synthetic sample data

## Demo link

Live demo: coming soon.

Open the showcase locally with the [Quickstart](../README.md#quickstart) in the README. GitHub Pages is not enabled for this repository.

## What's live vs next

**Live (private app, high level):** Statement parsing, categorization with memory, dashboard, net worth, coach, and app lock.

**Next:** A public demo on synthetic data that anyone can try without an account.

The demo is an illustration of the product idea. It is not financial, investment, tax, or legal advice. Figures in this repository are synthetic sample data only.
