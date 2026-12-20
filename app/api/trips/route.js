import { NextResponse } from 'next/server';
import { pool, query } from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET /api/trips -> list all trips
export async function GET() {
  const { rows } = await query('SELECT id, name, created_at FROM trips ORDER BY id DESC');
  return NextResponse.json(rows);
}

// POST /api/trips  { name, friends: ["Aarav", ...] }
export async function POST(req) {
  const { name, friends } = await req.json();
  const clean = (friends || []).map((f) => String(f).trim()).filter(Boolean);
  if (!name?.trim()) return NextResponse.json({ error: 'Trip name is required' }, { status: 400 });
  if (clean.length < 2) return NextResponse.json({ error: 'Add at least 2 friends' }, { status: 400 });
  if (new Set(clean.map((f) => f.toLowerCase())).size !== clean.length)
    return NextResponse.json({ error: 'Friend names must be unique' }, { status: 400 });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query('INSERT INTO trips(name) VALUES($1) RETURNING id', [name.trim()]);
    for (const f of clean)
      await client.query('INSERT INTO participants(trip_id, name) VALUES($1, $2)', [rows[0].id, f]);
    await client.query('COMMIT');
    return NextResponse.json({ id: rows[0].id }, { status: 201 });
  } catch (e) {
    await client.query('ROLLBACK');
    return NextResponse.json({ error: 'Could not create trip' }, { status: 500 });
  } finally {
    client.release();
  }
}
