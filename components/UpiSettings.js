'use client';
import { useState } from 'react';

// Lets the group save each friend's UPI ID so QR codes can be generated for them.
export default function UpiSettings({ tripId, participants, onSaved }) {
  const [values, setValues] = useState(
    Object.fromEntries(participants.map((p) => [p.id, p.upi_id || '']))
  );
  const [message, setMessage] = useState('');

  async function save(p) {
    setMessage('');
    const res = await fetch(`/api/trips/${tripId}/participants/${p.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ upiId: values[p.id] }),
    });
    const data = await res.json();
    setMessage(res.ok ? `Saved ${p.name}'s UPI ID` : data.error);
    if (res.ok) onSaved();
  }

  return (
    <section className="panel">
      <h2>UPI IDs</h2>
      <p className="muted">Add each friend's UPI ID so the people paying them get a QR code.</p>
      {participants.map((p) => (
        <div key={p.id} className="upi-row">
          <label>{p.name}
            <input value={values[p.id]} placeholder="name@oksbi"
              onChange={(e) => setValues({ ...values, [p.id]: e.target.value })} />
          </label>
          <button type="button" onClick={() => save(p)}>Save</button>
        </div>
      ))}
      {message && <p className="muted" role="status">{message}</p>}
    </section>
  );
}
