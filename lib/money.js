// ALL money in this file is in PAISE (integers). Rs 1 = 100 paise.
// Integers never suffer from floating point errors (0.1 + 0.2 !== 0.3).

export const toPaise = (rupees) => Math.round(Number(rupees) * 100);

// Split totalPaise among ids. Leftover paise go one-by-one to the first people.
// Returns { [id]: sharePaise }. The shares always add up to exactly totalPaise.
export function splitEqually(totalPaise, ids) {
  const base = Math.floor(totalPaise / ids.length);
  let remainder = totalPaise - base * ids.length;
  const shares = {};
  for (const id of ids) {
    const extra = remainder > 0 ? 1 : 0;
    remainder -= extra;
    shares[id] = base + extra;
  }
  return shares;
}

// items: [{ price (rupees), taxPercent, sharedBy: [ids] }]
// Each item's tax is added to THAT item, then split among the people who had it.
// So tax is proportional to what each person ate.
export function splitItemized(items) {
  const shares = {};
  let total = 0;
  for (const item of items) {
    const price = toPaise(item.price);
    const tax = Math.round((price * (Number(item.taxPercent) || 0)) / 100);
    const itemTotal = price + tax;
    total += itemTotal;
    const part = splitEqually(itemTotal, item.sharedBy);
    for (const id in part) shares[id] = (shares[id] || 0) + part[id];
  }
  return { total, shares };
}

// net = paid - share + settled. Positive: gets money back. Negative: owes.
export function computeBalances(participants, expenses, shares, payments) {
  const map = {};
  for (const p of participants) {
    map[p.id] = { id: p.id, name: p.name, paid: 0, share: 0, settled: 0, net: 0 };
  }
  for (const e of expenses) map[e.paid_by].paid += e.total_paise;
  for (const s of shares) map[s.participant_id].share += s.share_paise;
  for (const pay of payments) {
    map[pay.from_id].settled += pay.amount_paise; // payer has cleared some debt
    map[pay.to_id].settled -= pay.amount_paise; // receiver is owed less now
  }
  const list = Object.values(map);
  for (const b of list) b.net = b.paid - b.share + b.settled;
  return list;
}

// Greedy: biggest debtor pays biggest creditor. At most (n - 1) transfers.
export function simplifyDebts(balances) {
  const creditors = [];
  const debtors = [];
  for (const b of balances) {
    if (b.net > 0) creditors.push({ id: b.id, name: b.name, amt: b.net });
    else if (b.net < 0) debtors.push({ id: b.id, name: b.name, amt: -b.net });
  }
  const transfers = [];
  while (creditors.length && debtors.length) {
    creditors.sort((a, b) => b.amt - a.amt);
    debtors.sort((a, b) => b.amt - a.amt);
    const c = creditors[0];
    const d = debtors[0];
    const amount = Math.min(c.amt, d.amt);
    transfers.push({ fromId: d.id, from: d.name, toId: c.id, to: c.name, amount });
    c.amt -= amount;
    d.amt -= amount;
    if (c.amt === 0) creditors.shift();
    if (d.amt === 0) debtors.shift();
  }
  return transfers;
}
