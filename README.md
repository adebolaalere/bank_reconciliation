# Bank Reconciliation

A monthly bank reconciliation tool for an Oracle cash book against a bank statement.

- A welcome page to pick a tool, with saved reconciliations listed so you can carry on later (saved in the browser only).
- Upload the Oracle General Ledger report (PDF or text) as the cash book.
- Upload the bank statement as PDF (password-protected too), Excel or CSV. Columns are found by their headings and every line is checked against the running balance.
- Lines are matched automatically: one-to-one, and batches either way (one bank debit against many Oracle lines, or one Oracle line paid in several transfers). Dates may differ by up to a chosen number of days.
- One statement per month, as at month end, in the office template: balance as per cashbook, add unpresented cheques and unposted inflows, less uncredited lodgements and bank charges, balance as per bank statement.
- Schedules grouped by month of origin, a prepared-by and checked-by block, and a formatted Excel download with formulas: centred headings, Add and Less sections, and each schedule on its own sheet. The wording of the statement lines can be changed.
- Five schedules: Unpresented Lodgements and Direct Credits (Add); Uncredited Lodgements, Direct Debits and Bank Charges (Less). Bank debits are sorted into Direct Debits or Bank Charges (COMM, VAT, EMTL, SMS...) automatically, and any open item can be moved by hand to another schedule on the same side, so two items with the same figure can sit in different schedules.
- Matching compares month and year only, not the day, because cashbook dates are often the posting date; the window is set in months (same month up to 6 months either side; 6 months is the standard). Recurring amounts are paired in date order so they do not cross months.
- Months are linked: an open item stays on every month's schedules until the month it clears, however long that takes. Items that clear months later (a January cheque presented in June) are matched as "Late" for you to check. Open items from last year can be brought forward from the previous year's reconciliation, or typed in, so the new year starts where the old one ended.
- Pages: the reconciliation is split into Files (uploads and brought-forward items), Statement, Schedules and Matching tabs, each with a count; the month picker is shared.
- Matching from the schedules: tick open items in any schedule and match them from the bar at the bottom. Possible matches lists a cashbook line that equals a bank line plus or minus one or two others in the same period, such as a receipt booked net of bank charges.
- Knock-offs: a cashbook entry and its reversal (same amount, one debit and one credit) can be knocked off against each other so they leave the schedules. A receipt on the credit side or a payment on the debit side of the cashbook (as Oracle shows a reversal) is knocked off automatically against a matching entry, or against several entries when it is a lump sum, as are pairs with the same reference or the same details including a receipt or PV number; other likely pairs are listed under Possible knock-offs for you to confirm or dismiss; any lines on one side that net to zero can be selected and knocked off by hand.
- Large files: up to about 500,000 lines in one reconciliation. Matching uses indexes instead of comparing every line with every other, only the first few hundred lines of a list are drawn on screen (search or pick a month for the rest), and suggestions stop after a few seconds rather than freeze the page.
- Ledger reconciliation: upload Oracle GL reports for any codes, put the codes being reconciled in Ledger A and the codes they post against in Ledger B (for example 20223 against 10299 and the cashbook). Every debit in A should be a credit in B and the reverse. Lines are matched automatically (one-to-one and batches), with hand matching for amounts that do not agree, notes on each match, a trace search across all codes, four lists of unmatched items by month, and an Excel download.

## How it runs

It is a single static page (`index.html`) with no server and no build step. Files are read in the browser, and nothing is uploaded anywhere. Work is saved in the browser's own database (IndexedDB, which holds hundreds of megabytes; work saved by older versions in local storage is moved across when opened), so it stays on the computer where it was entered.

PDF reading uses pdf.js 3.11.174 and Excel uses SheetJS 0.18.5, both loaded from cdnjs when first needed.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Deploy

Import this repository in Vercel (Framework preset: Other, no build command, output directory: the repository root). Every push to `main` deploys again.

## Before launch

- [ ] Add a login so only staff can open the app. Options: Vercel password protection (paid plan), or sign-in with a small backend such as Supabase, which would also let saved work be shared between colleagues.

## Third-party code

`vendor/xlsx-js-style.min.js` is xlsx-js-style 1.2.0 (a styled build of SheetJS 0.18.5), Apache-2.0, licence in `vendor/xlsx-js-style.LICENSE`.
