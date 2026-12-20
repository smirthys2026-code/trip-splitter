// A UPI id looks like name@bank, for example aarav@oksbi
export const isValidUpi = (id) => /^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(id);

// Builds the standard UPI payment link. amountPaise is an integer.
// Opening this link on a phone opens the user's UPI app with everything filled in.
export function buildUpiLink({ upiId, name, amountPaise, note }) {
  const params = new URLSearchParams({
    pa: upiId,
    pn: name,
    am: (amountPaise / 100).toFixed(2),
    cu: 'INR',
    tn: note || 'Trip split',
  });
  return 'upi://pay?' + params.toString();
}
