# Trip Splitter

Track shared trip expenses, see who paid and who owes, and settle up with the fewest transfers.

**Stack:** Next.js (React) + Next.js API routes + PostgreSQL.

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env` and set `DATABASE_URL` (Supabase, Neon, or local Postgres).
3. `npm run db:init` creates the tables from `schema.sql`.
4. `npm run dev`, then open http://localhost:3000
5. `npm test` checks the money logic against the worked example.

## Database schema
- `trips(id, name, created_at)`
- `participants(id, trip_id, name)`
- `expenses(id, trip_id, title, paid_by, total_paise, split_type, items, created_at)`
- `expense_shares(id, expense_id, participant_id, share_paise)`: each person's share of each expense
- `payments(id, trip_id, from_id, to_id, amount_paise)`: repayments marked as paid
- `participants.upi_id` (optional): used to build the UPI payment link and QR

## API
- `POST /api/trips`, `GET /api/trips`, `GET /api/trips/:id`
- `POST /api/trips/:id/expenses`, `GET /api/trips/:id/expenses`
- `GET /api/trips/:id/balances` returns the total, each person's balance, and the minimum transfers
- `POST /api/trips/:id/payments`
- `PATCH /api/trips/:id/participants/:pid` saves a friend's UPI ID

## Splitting formulas
All money is stored as integer paise, so there are no floating point errors.
- **Equal / subset:** `base = floor(total / n)`, `remainder = total - base * n`. The first `remainder` people get 1 extra paisa. Shares always sum to the total exactly.
- **Itemized:** for each item, `tax = round(price * gst% / 100)`, `itemTotal = price + tax`. It is split among only the people who had that item, then each person's item shares are added up. Tax is therefore proportional to what each person ate.
- **Net balance:** `net = paid - share + settled`. Positive means the person gets money back, negative means they owe. All nets sum to 0.
- **Minimum transfers:** greedy. The biggest debtor pays the biggest creditor `min(debt, credit)` until everyone is at 0. This gives at most n-1 transfers.

## Edge cases handled
- Odd splits such as Rs 100 among 3 (33.34, 33.33, 33.33)
- The payer does not have to be in the split (for example, the one who skipped the cab)
- Items with 0% GST
- Empty subsets, zero or negative amounts, duplicate friend names and people from other trips are rejected
- Partial repayments reduce balances and the suggested transfers

## UPI payment links and QR
For each suggested transfer, the app builds `upi://pay?pa=<receiver UPI id>&pn=<name>&am=<amount>&cu=INR&tn=<note>` using the exact paise amount converted to rupees. On a phone, "Pay with UPI" opens the UPI app. "Show QR" renders the same link as a QR code (using the `qrcode` package) that another phone can scan.
