import assert from 'node:assert/strict';
import { splitEqually, splitItemized, computeBalances, simplifyDebts } from '../lib/money.js';

// Worked example from the recruitment PDF. Ids: A=1 B=2 C=3 D=4
const people = [{ id: 1, name: 'Aarav' }, { id: 2, name: 'Bhavya' }, { id: 3, name: 'Charan' }, { id: 4, name: 'Diya' }];

const momos = splitEqually(40000, [1, 2, 3, 4]);
const cab = splitEqually(90000, [2, 3, 4]);
const dinner = splitItemized([
  { price: 600, taxPercent: 5, sharedBy: [1, 2, 3] },
  { price: 400, taxPercent: 18, sharedBy: [4] },
  { price: 8, taxPercent: 0, sharedBy: [1, 2, 3, 4] },
]);
assert.equal(dinner.total, 111000);
assert.deepEqual(dinner.shares, { 1: 21200, 2: 21200, 3: 21200, 4: 47400 });

const expenses = [
  { paid_by: 1, total_paise: 40000 },
  { paid_by: 2, total_paise: 90000 },
  { paid_by: 3, total_paise: 111000 },
];
const shares = [];
for (const part of [momos, cab, dinner.shares])
  for (const id in part) shares.push({ participant_id: Number(id), share_paise: part[id] });

const bal = computeBalances(people, expenses, shares, []);
assert.deepEqual(bal.map((b) => b.net), [8800, 28800, 49800, -87400]);
assert.equal(bal.reduce((s, b) => s + b.net, 0), 0);

const t = simplifyDebts(bal);
assert.deepEqual(t.map((x) => [x.from, x.to, x.amount]), [
  ['Diya', 'Charan', 49800], ['Diya', 'Bhavya', 28800], ['Diya', 'Aarav', 8800],
]);

// Rs 100 among 3 people: no paisa lost or created
const odd = splitEqually(10000, [1, 2, 3]);
assert.deepEqual(odd, { 1: 3334, 2: 3333, 3: 3333 });

// A partial payment reduces what is owed
const after = computeBalances(people, expenses, shares, [{ from_id: 4, to_id: 3, amount_paise: 10000 }]);
assert.equal(after[3].net, -77400);
assert.equal(after[2].net, 39800);

console.log('All money tests passed.');

// UPI link
import { buildUpiLink, isValidUpi } from '../lib/upi.js';
assert.equal(
  buildUpiLink({ upiId: 'charan@oksbi', name: 'Charan', amountPaise: 49800, note: 'Trip split' }),
  'upi://pay?pa=charan%40oksbi&pn=Charan&am=498.00&cu=INR&tn=Trip+split'
);
assert.ok(isValidUpi('charan@oksbi') && !isValidUpi('charan') && !isValidUpi('a b@upi'));
console.log('UPI tests passed.');
