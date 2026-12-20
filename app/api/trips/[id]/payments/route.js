import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { toPaise } from '@/lib/money';

export const dynamic = 'force-dynamic';

// POST /api/trips/:id/payments  { fromId, toId, amount (rupees) }
export async function POST(req, { params }) {
  const tripId = Number(params.id);
  const { fromId, toId, amount } = await req.json();
  const paise = toPaise(amount);
  if (!(paise > 0)) return NextResponse.json({ error: 'Amount must be above 0' }, { status: 400 });
  if (fromId === toId) return NextResponse.json({ error: 'Cannot pay yourself' }, { status: 400 });

  const people = await query('SELECT id FROM participants WHERE trip_id = $1', [tripId]);
  const ids = new Set(people.rows.map((p) => p.id));
  if (!ids.has(Number(fromId)) || !ids.has(Number(toId)))
    return NextResponse.json({ error: 'Both people must be in this trip' }, { status: 400 });

  await query('INSERT INTO payments(trip_id, from_id, to_id, amount_paise) VALUES($1,$2,$3,$4)',
    [tripId, Number(fromId), Number(toId), paise]);
  return NextResponse.json({ ok: true }, { status: 201 });
}
