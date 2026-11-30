// Year-end offers. Dates are inclusive (local time).
// The server imports this same file, so totals cannot be tampered with
// from the browser. Edit once, applies everywhere.

export const OFFERS = [
  {
    code: 'NEWYEAR25',
    title: '25% OFF up to ₹150',
    subtitle: 'Year-end party special on orders above ₹499',
    type: 'percent',
    value: 25,
    maxDiscount: 150,
    minOrder: 499,
    validFrom: '2026-12-01',
    validTo: '2027-01-05',
    color: '#c2410c',
  },
  {
    code: 'FLAT100',
    title: 'FLAT ₹100 OFF',
    subtitle: 'On family orders above ₹799',
    type: 'flat',
    value: 100,
    minOrder: 799,
    validFrom: '2026-12-01',
    validTo: '2027-01-05',
    color: '#7c2d12',
  },
  {
    code: 'BIRYANI50',
    title: '₹50 OFF on Biryani',
    subtitle: 'Add any biryani to your cart. Min order ₹299',
    type: 'flat',
    value: 50,
    minOrder: 299,
    requiresCategory: 'biryani',
    validFrom: '2026-12-15',
    validTo: '2026-12-31',
    color: '#9a3412',
  },
  {
    code: 'FIRSTORDER',
    title: '20% OFF your first order',
    subtitle: 'Up to ₹100. Welcome to the family!',
    type: 'percent',
    value: 20,
    maxDiscount: 100,
    minOrder: 199,
    validFrom: '2026-12-01',
    validTo: '2027-03-31',
    color: '#b45309',
  },
];

export function isOfferActive(offer, now = new Date()) {
  const start = new Date(offer.validFrom + 'T00:00:00');
  const end = new Date(offer.validTo + 'T23:59:59');
  return now >= start && now <= end;
}
