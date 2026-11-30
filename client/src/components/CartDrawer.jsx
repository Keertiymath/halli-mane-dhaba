import { useState } from 'react';
import { inr, computeBill, evaluateCoupon } from '../lib/pricing.js';
import { RESTAURANT } from '../data/menu.js';

export default function CartDrawer({ open, lines, couponCode, onCoupon, onAdd, onRemove, onClose, onCheckout }) {
  const [draft, setDraft] = useState(couponCode || '');
  const bill = computeBill(lines, couponCode);
  const preview = draft && draft !== couponCode ? evaluateCoupon(draft, lines) : null;

  const apply = () => {
    const res = evaluateCoupon(draft, lines);
    if (res.ok) onCoupon(draft.trim().toUpperCase());
  };

  return (
    <>
      <div className={'scrim' + (open ? ' show' : '')} onClick={onClose} />
      <aside className={'drawer' + (open ? ' show' : '')} aria-hidden={!open}>
        <header className="drawer-head">
          <h2>Your cart</h2>
          <button className="icon" onClick={onClose} aria-label="Close cart">✕</button>
        </header>

        {lines.length === 0 ? (
          <div className="empty">
            <span>🛒</span>
            <p>Your cart is empty. Add something tasty!</p>
          </div>
        ) : (
          <>
            <ul className="cart-lines">
              {lines.map((l) => (
                <li key={l.key}>
                  <div>
                    <span className={'vegmark ' + (l.veg ? 'veg' : 'nonveg')} />
                    <strong>{l.name}</strong> <small className="muted">· {l.size}</small>
                    <div className="muted small">{inr(l.price)} each</div>
                  </div>
                  <div className="stepper">
                    <button onClick={() => onRemove(l)} aria-label="Remove one">−</button>
                    <span>{l.qty}</span>
                    <button onClick={() => onAdd(l)} aria-label="Add one">+</button>
                  </div>
                  <b>{inr(l.price * l.qty)}</b>
                </li>
              ))}
            </ul>

            <div className="coupon">
              <div className="coupon-row">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code"
                  aria-label="Coupon code"
                />
                {couponCode && draft === couponCode ? (
                  <button className="ghost" onClick={() => { onCoupon(''); setDraft(''); }}>Remove</button>
                ) : (
                  <button className="primary small-btn" onClick={apply} disabled={!draft}>Apply</button>
                )}
              </div>
              {couponCode && bill.coupon.ok && <p className="ok">✓ {bill.coupon.reason}</p>}
              {couponCode && !bill.coupon.ok && <p className="err">{bill.coupon.reason}</p>}
              {preview && !preview.ok && <p className="err">{preview.reason}</p>}
            </div>

            <dl className="bill">
              <div><dt>Item total</dt><dd>{inr(bill.subtotal)}</dd></div>
              {bill.discount > 0 && <div className="ok"><dt>Coupon discount</dt><dd>− {inr(bill.discount)}</dd></div>}
              <div>
                <dt>Delivery fee</dt>
                <dd>{bill.deliveryFee === 0 ? <span className="ok">FREE</span> : inr(bill.deliveryFee)}</dd>
              </div>
              <div><dt>Packaging</dt><dd>{inr(bill.packaging)}</dd></div>
              <div><dt>GST ({RESTAURANT.gstPercent}%)</dt><dd>{inr(bill.gst)}</dd></div>
              <div className="total"><dt>To pay</dt><dd>{inr(bill.total)}</dd></div>
            </dl>
            {bill.deliveryFee > 0 && (
              <p className="hint">Add {inr(RESTAURANT.freeDeliveryAbove - bill.subtotal)} more for free delivery</p>
            )}
            <button className="primary wide" onClick={onCheckout}>Proceed to checkout · {inr(bill.total)}</button>
          </>
        )}
      </aside>
    </>
  );
}
