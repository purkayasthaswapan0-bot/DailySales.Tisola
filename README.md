# Tisola Daily Sales

A daily sales register for Team Tisola. A single-file web app (`index.html`: HTML, CSS and vanilla JavaScript) that records sales, tracks payments and party-wise balances, and keeps its data in a Google Sheet.

## Features

- **Add sale:** entry number (auto, unique), date, customer name, mobile (optional), address (optional), product with UQC, quantity, unit price, cash and UPI received, remaining balance, channel (Online/Offline) and notes
- **Daily log:** view, edit and delete by date. Every edit or delete is recorded with the previous and the new entry
- **Summary:** today / 7 days / month totals, balance due **by party**, 14-day chart, top products and channels
- **Export:** Excel workbook with a Sales sheet and a Party balance sheet
- **Sign-in:** login IDs from the `Users` sheet, with an admin role
- **Admin tabs:** Users, History (audit trail), Products (name + UQC)
- **Google Sheets sync** (see below)

## How it runs

The app is published as a Claude artifact. Sign-in, Google Sheets sync and the Excel download use the Claude artifact runtime (`window.claude`, the `mcp` and `downloads` capabilities), so those features work when the page is opened through claude.ai. Opened as a plain local file, the app falls back to browser storage only and sign-in is unavailable.

To host it elsewhere you would replace the Sheets calls in `index.html` (search for `callTool`) with calls to your own backend or the Google Sheets API.

## Google Sheet structure

See [docs/google-sheet-structure.md](docs/google-sheet-structure.md). Set the spreadsheet ID in `index.html` (`SHEET`, defined twice: in the sign-in script and in the sync section).

## Security notes

- Passwords are checked in the browser against the `Users` sheet. Anyone who can open the sheet can read or edit it. This is a convenience sign-in, not strong security.
- Keep the Google Sheet shared only with the people who need it.
- Do not commit passwords or private keys to this repository.

## Files

- `index.html`: the app
- `docs/google-sheet-structure.md`: sheet tabs and columns
- `docs/neumorphic-login-design.html`: standalone design of the login screen