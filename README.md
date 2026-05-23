# AI Trading Institute Course OS

Interactive e-learning implementation for the curriculum in `mba_ai_quant_trading_full_curriculum.md`.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173/`.

## Build

```bash
npm run build
```

## Crypto Checkout

The landing page includes a configurable crypto checkout. Add payment URIs or hosted merchant checkout URLs to `.env` before production launch:

```bash
VITE_BTC_PAYMENT_URI=bitcoin:merchant-address?amount=0.01
VITE_SOLANA_PAY_URL=solana:https://your-solana-pay-endpoint
VITE_USDT_PAYMENT_URI=https://your-merchant-checkout/usdt
VITE_BTS_PAYMENT_URI=https://your-merchant-checkout/bts
```

Without those values, checkout buttons stay disabled so the app does not pretend to collect real money.

## Market Chart

The landing chart fetches `URTH.US` from Stooq as a global equity index proxy and refreshes every hour in the browser. If the quote endpoint is unavailable, the UI shows fallback data instead of breaking.

## Content Source

The course is parsed from `mba_ai_quant_trading_full_curriculum.md`, so updates to the Markdown curriculum flow into the app structure automatically:

- semesters and modules become navigation
- objectives, topics, exercises, formulas, and deliverables become module sections
- certifications and pricing become program panels
- module topics generate the lesson path and knowledge checks
