'use client';
import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Dashboard from '@/components/Dashboard';
import Settlements from '@/components/Settlements';
import ExpenseForm from '@/components/ExpenseForm';
import History from '@/components/History';
import UpiSettings from '@/components/UpiSettings';

export default function TripPage() {
  const { id } = useParams();
  const [trip, setTrip] = useState(null);
  const [balances, setBalances] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [error, setError] = useState('');

  // Reload everything from the backend (the database is the source of truth).
  const load = useCallback(async () => {
    try {
      const [t, b, e] = await Promise.all([
        fetch(`/api/trips/${id}`).then((r) => r.json()),
        fetch(`/api/trips/${id}/balances`).then((r) => r.json()),
        fetch(`/api/trips/${id}/expenses`).then((r) => r.json()),
      ]);
      if (t.error) return setError(t.error);
      setTrip(t); setBalances(b); setExpenses(e);
    } catch {
      setError('Could not load this trip. Check your connection and refresh.');
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (error) return <p className="error">{error}</p>;
  if (!trip || !balances) return <p className="muted">Loading…</p>;

  return (
    <>
      <Link href="/" className="back">All trips</Link>
      <h1>{trip.name}</h1>
      <Dashboard data={balances} />
      <Settlements tripId={id} transfers={balances.transfers} participants={trip.participants} onChange={load} />
      <ExpenseForm tripId={id} participants={trip.participants} onAdded={load} />
      <History expenses={expenses} />
      <UpiSettings key={trip.participants.map((p) => p.upi_id).join('|')} tripId={id} participants={trip.participants} onSaved={load} />
    </>
  );
}
