import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET /api/trips/:id -> trip + its participants
export async function GET(_req, { params }) {
  const id = Number(params.id);
  const trip = await query('SELECT id, name FROM trips WHERE id = $1', [id]);
  if (!trip.rows.length) return NextResponse.json({ error: 'Trip not found' }, { status: 404 });
  const people = await query('SELECT id, name, upi_id FROM participants WHERE trip_id = $1 ORDER BY id', [id]);
  return NextResponse.json({ ...trip.rows[0], participants: people.rows });
}
