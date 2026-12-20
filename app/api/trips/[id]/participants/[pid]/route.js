import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { isValidUpi } from '@/lib/upi';

export const dynamic = 'force-dynamic';

// PATCH /api/trips/:id/participants/:pid  { upiId }  (empty string clears it)
export async function PATCH(req, { params }) {
  const { upiId } = await req.json();
  const value = String(upiId || '').trim();
  if (value && !isValidUpi(value))
    return NextResponse.json({ error: 'That UPI ID looks wrong. Example: name@oksbi' }, { status: 400 });

  const { rowCount } = await query(
    'UPDATE participants SET upi_id = $1 WHERE id = $2 AND trip_id = $3',
    [value || null, Number(params.pid), Number(params.id)]
  );
  if (!rowCount) return NextResponse.json({ error: 'Friend not found in this trip' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
