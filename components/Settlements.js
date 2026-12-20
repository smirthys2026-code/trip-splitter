'use client';
import { useState } from 'react';
import { rupees } from '@/lib/format';
import { buildUpiLink } from '@/lib/upi';
import UpiQr from '@/components/UpiQr';
import Avatar from '@/components/Avatar';

// Shows the minimum set of transfers. Each one can open a UPI app or show a QR.
export default function Settlements({ tripId, transfers, participants, onChange }) {
  const [openQr, setOpenQr] = useState(null);

  async function markPaid(t) {
    await fetch(`/api/trips/${tripId}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fromId: t.fromId, toId: t.toId, amount: t.amount / 100 }),
    });
    setOpenQr(null);
    onChange();
  }

  return (
    <section className="panel">
      <h2>Settle up</h2>
      {transfers.length === 0 && <p className="muted">Everyone is settled. Nothing to pay.</p>}
      <ul className="plain">
        {transfers.map((t) => {
          const key = t.fromId + '-' + t.toId;
          const receiver = participants.find((p) => p.id === t.toId);
          const link = receiver?.upi_id
            ? buildUpiLink({ upiId: receiver.upi_id, name: t.to, amountPaise: t.amount, note: 'Trip split' })
            : null;
          return (
            <li key={key} className="settle">
              <div className="transfer">
                <div className="flow">
                  <Avatar id={t.fromId} name={t.from} />
                  <span className="arrow" aria-hidden="true" />
                  <Avatar id={t.toId} name={t.to} />
                  <span><strong>{t.from}</strong> pays <strong>{t.to}</strong></span>
                </div>
                <strong className="amt">{rupees(t.amount)}</strong>
              </div>
              <div className="actions">
                {link && <a className="btn" href={link}>Pay with UPI</a>}
                {link && (
                  <button onClick={() => setOpenQr(openQr === key ? null : key)}>
                    {openQr === key ? 'Hide QR' : 'Show QR'}
                  </button>
                )}
                <button onClick={() => markPaid(t)}>Mark as paid</button>
              </div>
              {!link && <p className="muted">Add {t.to}'s UPI ID below to get a QR code.</p>}
              {link && openQr === key && <UpiQr link={link} />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
