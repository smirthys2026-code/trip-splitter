import { rupees } from '@/lib/format';
import Avatar from '@/components/Avatar';

// Trip total, then one card-row per friend: paid, share and status.
export default function Dashboard({ data }) {
  return (
    <section className="panel">
      <div className="summary">
        <span className="muted">Trip total</span>
        <strong>{rupees(data.total)}</strong>
      </div>
      <ul className="plain people">
        {data.balances.map((b) => (
          <li key={b.id} className="person">
            <Avatar id={b.id} name={b.name} />
            <div className="pinfo">
              <strong>{b.name}</strong>
              <span className="muted">Paid {rupees(b.paid)}, share {rupees(b.share)}</span>
            </div>
            <span className={'pill ' + (b.net > 0 ? 'pill-plus' : b.net < 0 ? 'pill-minus' : 'pill-zero')}>
              {b.net > 0 && `Gets back ${rupees(b.net)}`}
              {b.net < 0 && `Owes ${rupees(-b.net)}`}
              {b.net === 0 && 'Settled'}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
