import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { computeBalances, simplifyDebts } from '@/lib/money';

export const dynamic = 'force-dynamic';

// GET /api/trips/:id/balances -> total, per-person balances, minimum transfers
export async function GET(_req, { params }) {
  const id = Number(params.id);
  const [people, expenses, shares, payments] = await Promise.all([
    query('SELECT id, name FROM participants WHERE trip_id = $1 ORDER BY id', [id]),
    query('SELECT id, paid_by, total_paise FROM expenses WHERE trip_id = $1', [id]),
    query(
      `SELECT s.participant_id, s.share_paise FROM expense_shares s
         JOIN expenses e ON e.id = s.expense_id WHERE e.trip_id = $1`, [id]),
    query('SELECT from_id, to_id, amount_paise FROM payments WHERE trip_id = $1', [id]),
  ]);
  const balances = computeBalances(people.rows, expenses.rows, shares.rows, payments.rows);
  const total = expenses.rows.reduce((sum, e) => sum + e.total_paise, 0);
  return NextResponse.json({ total, balances, transfers: simplifyDebts(balances) });
}
