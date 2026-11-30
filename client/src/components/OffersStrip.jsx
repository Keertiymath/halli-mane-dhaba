import { OFFERS, isOfferActive } from '../data/offers.js';

function daysLeft(validTo) {
  const end = new Date(validTo + 'T23:59:59');
  return Math.max(0, Math.ceil((end - new Date()) / 86400000));
}

export default function OffersStrip({ appliedCode, onApply }) {
  const active = OFFERS.filter((o) => isOfferActive(o));
  if (active.length === 0) return null;
  return (
    <section className="offers">
      <div className="container">
        <div className="section-head">
          <h2>🎉 Year-End Offers</h2>
          <p className="muted">Tap a coupon to apply it at checkout</p>
        </div>
        <div className="offers-row">
          {active.map((o) => {
            const applied = appliedCode === o.code;
            return (
              <button
                key={o.code}
                className={'offer-card' + (applied ? ' applied' : '')}
                style={{ '--accent': o.color }}
                onClick={() => onApply(applied ? '' : o.code)}
              >
                <div className="offer-top">
                  <strong>{o.title}</strong>
                  <span className="offer-code">{o.code}</span>
                </div>
                <p>{o.subtitle}</p>
                <small>{applied ? '✓ Applied' : `Ends in ${daysLeft(o.validTo)} days · Tap to apply`}</small>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
