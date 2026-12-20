import { rupees } from '@/lib/format';

const LABEL = { equal: 'Equal split', subset: 'Subset split', itemized: 'Itemized bill' };

// Every expense ever logged, with who paid and each person's share.
export default function History({ expenses }) {
  return (
    <section className="panel">
      <h2>History</h2>
      {expenses.length === 0 && <p className="muted">No expenses yet. Add the first one above.</p>}
      <ul className="plain">
        {expenses.map((e) => (
          <li key={e.id} className="expense">
            <div className="row">
              <strong>{e.title}</strong>
              <strong>{rupees(e.total_paise)}</strong>
            </div>
            <p className="muted">
              {e.paid_by_name} paid on {new Date(e.created_at).toLocaleDateString('en-IN')}
              <span className="badge">{LABEL[e.split_type]}</span>
            </p>
            <p className="shares">
              {e.shares.map((s) => `${s.name} ${rupees(s.share_paise)}`).join(', ')}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
