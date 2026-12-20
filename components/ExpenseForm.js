'use client';
import { useState } from 'react';

const newItem = (ids) => ({ name: '', price: '', taxPercent: '0', sharedBy: ids });

// Add or remove one id from a list.
const toggle = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

export default function ExpenseForm({ tripId, participants, onAdded }) {
  const allIds = participants.map((p) => p.id);
  const [title, setTitle] = useState('');
  const [paidBy, setPaidBy] = useState(allIds[0]);
  const [splitType, setSplitType] = useState('equal');
  const [amount, setAmount] = useState('');
  const [selected, setSelected] = useState(allIds);
  const [items, setItems] = useState([newItem(allIds)]);
  const [error, setError] = useState('');

  const updateItem = (i, patch) => setItems(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));

  async function submit(e) {
    e.preventDefault();
    setError('');
    const res = await fetch(`/api/trips/${tripId}/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, paidBy, splitType, amount, participantIds: selected, items }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error);
    setTitle(''); setAmount(''); setItems([newItem(allIds)]); setSelected(allIds);
    onAdded();
  }

  const checks = (value, onToggle) =>
    participants.map((p) => (
      <label key={p.id} className="check">
        <input type="checkbox" checked={value.includes(p.id)} onChange={() => onToggle(p.id)} />
        {p.name}
      </label>
    ));

  return (
    <section className="panel">
      <h2>Add expense</h2>
      <form onSubmit={submit}>
        <label>What was it for?
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tawang roadside momos" />
        </label>
        <label>Who paid?
          <select value={paidBy} onChange={(e) => setPaidBy(Number(e.target.value))}>
            {participants.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>

        <div className="tabs" role="tablist">
          {[['equal', 'Equal'], ['subset', 'Subset'], ['itemized', 'Itemized bill']].map(([key, label]) => (
            <button type="button" key={key} role="tab" aria-selected={splitType === key}
              className={splitType === key ? 'tab active' : 'tab'} onClick={() => setSplitType(key)}>
              {label}
            </button>
          ))}
        </div>

        {splitType !== 'itemized' && (
          <label>Amount (₹)
            <input type="number" inputMode="decimal" min="0" step="0.01" value={amount}
              onChange={(e) => setAmount(e.target.value)} placeholder="400" />
          </label>
        )}

        {splitType === 'equal' && <p className="muted">Split equally between all {participants.length} friends.</p>}

        {splitType === 'subset' && (
          <fieldset><legend>Who shared it?</legend>
            <div className="checks">{checks(selected, (id) => setSelected(toggle(selected, id)))}</div>
          </fieldset>
        )}

        {splitType === 'itemized' && (
          <>
            {items.map((it, i) => (
              <fieldset key={i} className="item">
                <legend>Item {i + 1}</legend>
                <div className="grid3">
                  <label>Name
                    <input value={it.name} onChange={(e) => updateItem(i, { name: e.target.value })} placeholder="Thukpa" />
                  </label>
                  <label>Price (₹)
                    <input type="number" inputMode="decimal" min="0" step="0.01" value={it.price}
                      onChange={(e) => updateItem(i, { price: e.target.value })} />
                  </label>
                  <label>GST %
                    <input type="number" inputMode="decimal" min="0" max="100" step="0.1" value={it.taxPercent}
                      onChange={(e) => updateItem(i, { taxPercent: e.target.value })} />
                  </label>
                </div>
                <div className="checks">{checks(it.sharedBy, (id) => updateItem(i, { sharedBy: toggle(it.sharedBy, id) }))}</div>
                {items.length > 1 && (
                  <button type="button" className="link" onClick={() => setItems(items.filter((_, idx) => idx !== i))}>
                    Remove item
                  </button>
                )}
              </fieldset>
            ))}
            <button type="button" onClick={() => setItems([...items, newItem(allIds)])}>Add another item</button>
          </>
        )}

        {error && <p className="error">{error}</p>}
        <button className="primary">Save expense</button>
      </form>
    </section>
  );
}
