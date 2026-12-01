import { OFFERS, isOfferActive } from '../data/offers.js';

function daysLeft(validTo) {
  const end = new Date(validTo + 'T23:59:59');
  return Math.max(0, Math.ceil((end - new Date()) / 86400000));
}

export default function OffersStrip({ appliedCode, onApply }) {
  const active = OFFERS.filter((o) => isOfferActive(o));
  if (active.length === 0) return null;
  return (
    <section className="offers" id="offers">
      <div className="section-head">
        <h2>Year-End Offers</h2>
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
              <span className="offer-ico" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M21.4 11.6 12.4 2.6A2 2 0 0 0 11 2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 .6 1.4l9 9a2 2 0 0 0 2.8 0l7-7a2 2 0 0 0 0-2.8ZM6.5 8A1.5 1.5 0 1 1 8 6.5 1.5 1.5 0 0 1 6.5 8Z"/></svg>
              </span>
              <span className="offer-body">
                <strong>{o.title}</strong>
                <small>{o.subtitle}</small>
                <em>{applied ? '✓ Applied' : `USE ${o.code} · ends in ${daysLeft(o.validTo)} days`}</em>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
