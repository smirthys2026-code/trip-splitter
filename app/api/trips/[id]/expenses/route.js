import { NextResponse } from 'next/server';
import { pool, query } from '@/lib/db';
import { splitEqually, splitItemized, toPaise } from '@/lib/money';

export const dynamic = 'force-dynamic';

// GET /api/trips/:id/expenses -> history, newest first, with each person's share
export async function GET(_req, { params }) {
  const { rows } = await query(
    `SELECT e.id, e.title, e.split_type, e.total_paise, e.items, e.created_at,
            p.name AS paid_by_name,
            COALESCE(json_agg(json_build_object('name', sp.name, 'share_paise', s.share_paise))
                     FILTER (WHERE s.id IS NOT NULL), '[]') AS shares
       FROM expenses e
       JOIN participants p ON p.id = e.paid_by
       LEFT JOIN expense_shares s ON s.expense_id = e.id
       LEFT JOIN participants sp ON sp.id = s.participant_id
      WHERE e.trip_id = $1
      GROUP BY e.id, p.name
      ORDER BY e.id DESC`,
    [Number(params.id)]
  );
  return NextResponse.json(rows);
}

// Throws an Error with a friendly message if the input is bad.
function buildShares(body, validIds) {
  const unique = (arr) => new Set(arr).size === arr.length;
  const allValid = (arr) => arr.length > 0 && unique(arr) && arr.every((id) => validIds.has(id));

  if (body.splitType === 'itemized') {
    if (!Array.isArray(body.items) || !body.items.length) throw new Error('Add at least one item');
    const items = body.items.map((i) => ({
      name: String(i.name || '').trim(),
      price: Number(i.price),
      taxPercent: Number(i.taxPercent) || 0,
      sharedBy: (i.sharedBy || []).map(Number),
    }));
    for (const i of items) {
      if (!(i.price > 0)) throw new Error('Every item needs a price above 0');
      if (i.taxPercent < 0 || i.taxPercent > 100) throw new Error('Tax must be between 0 and 100');
      if (!allValid(i.sharedBy)) throw new Error('Every item needs at least one person sharing it');
    }
    return { ...splitItemized(items), items };
  }

  const ids = body.splitType === 'equal' ? [...validIds] : (body.participantIds || []).map(Number);
  if (body.splitType !== 'equal' && !allValid(ids)) throw new Error('Pick at least one person to split with');
  const total = toPaise(body.amount);
  if (!(total > 0)) throw new Error('Amount must be above 0');
  return { total, shares: splitEqually(total, ids), items: null };
}

// POST /api/trips/:id/expenses
export async function POST(req, { params }) {
  const tripId = Number(params.id);
  const body = await req.json();
  const people = await query('SELECT id FROM participants WHERE trip_id = $1', [tripId]);
  const validIds = new Set(people.rows.map((p) => p.id));

  let result;
  try {
    if (!body.title?.trim()) throw new Error('Give the expense a title');
    if (!['equal', 'subset', 'itemized'].includes(body.splitType)) throw new Error('Unknown split type');
    if (!validIds.has(Number(body.paidBy))) throw new Error('Choose who paid');
    result = buildShares(body, validIds);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO expenses(trip_id, title, paid_by, total_paise, split_type, items)
       VALUES($1,$2,$3,$4,$5,$6) RETURNING id`,
      [tripId, body.title.trim(), Number(body.paidBy), result.total, body.splitType,
       result.items ? JSON.stringify(result.items) : null]
    );
    for (const [pid, share] of Object.entries(result.shares))
      await client.query(
        'INSERT INTO expense_shares(expense_id, participant_id, share_paise) VALUES($1,$2,$3)',
        [rows[0].id, Number(pid), share]
      );
    await client.query('COMMIT');
    return NextResponse.json({ id: rows[0].id }, { status: 201 });
  } catch (e) {
    await client.query('ROLLBACK');
    return NextResponse.json({ error: 'Could not save expense' }, { status: 500 });
  } finally {
    client.release();
  }
}
