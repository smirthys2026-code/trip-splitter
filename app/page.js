'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [name, setName] = useState('');
  const [friends, setFriends] = useState('');
  const [trips, setTrips] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/trips').then((r) => r.json()).then(setTrips).catch(() => {});
  }, []);

  async function createTrip(e) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/trips', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, friends: friends.split(',') }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error);
    window.location.href = '/trips/' + data.id;
  }

  return (
    <>
      
      <section className="panel">
        <h2>Start a trip</h2>
        <form onSubmit={createTrip}>
          <label>Trip name
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Arunachal Pradesh" />
          </label>
          <label>Friends (separate names with commas)
            <input value={friends} onChange={(e) => setFriends(e.target.value)} placeholder="Aarav, Bhavya, Charan, Diya" />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="primary">Create trip</button>
        </form>
      </section>

      <section className="panel">
        <h2>Your trips</h2>
        {trips.length === 0 && <p className="muted">No trips yet. Create one above.</p>}
        <ul className="plain">
          {trips.map((t) => (
            <li key={t.id}><Link className="tripLink" href={'/trips/' + t.id}>{t.name}</Link></li>
          ))}
        </ul>
      </section>
    </>
  );
}
