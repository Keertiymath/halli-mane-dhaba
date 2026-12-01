import { useEffect, useState } from 'react';
import { inr, computeBill } from '../lib/pricing.js';
import { RESTAURANT } from '../data/menu.js';
import { createOrder, verifyPayment, confirmCod, getHealth } from '../lib/api.js';

const EMPTY = { name: '', phone: '', address: '', landmark: '', notes: '', mode: 'delivery', payment: 'online' };

export default function Checkout({ lines, couponCode, onBack, onSuccess }) {
  const [form, setForm] = useState(() => {
    try { return { ...EMPTY, ...JSON.parse(localStorage.getItem('hmd-customer') || '{}') }; } catch { return EMPTY; }
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [demoMode, setDemoMode] = useState(false);
  useEffect(() => { getHealth().then((h) => setDemoMode(!!h.demo)).catch(() => {}); }, []);
  const bill = computeBill(lines, couponCode);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const valid =
    form.name.trim().length >= 2 &&
    /^[6-9]\d{9}$/.test(form.phone.trim()) &&
    (form.mode === 'pickup' || form.address.trim().length >= 10);

  async function placeOrder(e) {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setError('');
    try {
      localStorage.setItem('hmd-customer', JSON.stringify({ name: form.name, phone: form.phone, address: form.address, landmark: form.landmark }));
      const payload = {
        items: lines.map((l) => ({ id: l.id, size: l.size, qty: l.qty })),
        couponCode: couponCode || null,
        customer: { name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim(), landmark: form.landmark.trim(), notes: form.notes.trim() },
        mode: form.mode,
        payment: form.payment,
      };
      const order = await createOrder(payload);

      if (form.payment === 'cod') {
        const done = await confirmCod(order.orderId);
        onSuccess(done);
        return;
      }

      if (order.demo) {
        // No Razorpay keys configured on the server: simulate a successful payment.
        const done = await verifyPayment({ orderId: order.orderId, demo: true });
        onSuccess(done);
        return;
      }

      if (!window.Razorpay) throw new Error('Payment SDK failed to load. Check your connection and retry.');

      await new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: order.keyId,
          amount: order.amount,
          currency: order.currency,
          name: RESTAURANT.name,
          description: `Order ${order.orderId}`,
          order_id: order.razorpayOrderId,
          prefill: { name: form.name, contact: form.phone },
          notes: { orderId: order.orderId },
          theme: { color: '#c2410c' },
          handler: async (resp) => {
            try {
              const done = await verifyPayment({
                orderId: order.orderId,
                razorpay_order_id: resp.razorpay_order_id,
                razorpay_payment_id: resp.razorpay_payment_id,
                razorpay_signature: resp.razorpay_signature,
              });
              onSuccess(done);
              resolve();
            } catch (err) { reject(err); }
          },
          modal: { ondismiss: () => reject(new Error('Payment cancelled. Your cart is saved, try again when ready.')) },
        });
        rzp.on('payment.failed', (r) => reject(new Error(r.error?.description || 'Payment failed')));
        rzp.open();
      });
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="checkout container">
      <button className="link back" onClick={onBack}>← Back to menu</button>
      <div className="checkout-grid">
        <form className="card" onSubmit={placeOrder}>
          <h2>Delivery details</h2>
          <div className="seg">
            <button type="button" className={form.mode === 'delivery' ? 'on' : ''} onClick={() => setForm({ ...form, mode: 'delivery' })}>🛵 Delivery</button>
            <button type="button" className={form.mode === 'pickup' ? 'on' : ''} onClick={() => setForm({ ...form, mode: 'pickup' })}>🥡 Pickup</button>
          </div>
          <label>Name<input value={form.name} onChange={set('name')} required minLength={2} placeholder="Your name" /></label>
          <label>Mobile number<input value={form.phone} onChange={set('phone')} inputMode="numeric" pattern="[6-9][0-9]{9}" required placeholder="10-digit mobile" /></label>
          {form.mode === 'delivery' && (
            <>
              <label>Address<textarea value={form.address} onChange={set('address')} rows={3} required minLength={10} placeholder="House / flat, street, area" /></label>
              <label>Landmark (optional)<input value={form.landmark} onChange={set('landmark')} placeholder="Near..." /></label>
            </>
          )}
          <label>Cooking instructions (optional)<input value={form.notes} onChange={set('notes')} placeholder="Less spicy, no onion..." /></label>

          <h2>Payment</h2>
          {demoMode && (
            <p className="demo-banner">
              <strong>Test mode:</strong> online payments are simulated and no money is collected.
              Add your Razorpay keys to <code>server/.env</code> to accept real UPI, QR, card and net banking payments.
            </p>
          )}
          <div className="pay-options">
            <label className={'pay' + (form.payment === 'online' ? ' on' : '')}>
              <input type="radio" name="payment" checked={form.payment === 'online'} onChange={() => setForm({ ...form, payment: 'online' })} />
              <span><strong>Pay online{demoMode ? ' (test)' : ''}</strong><small>UPI / QR · Cards · Net banking · Wallets (Razorpay)</small></span>
            </label>
            <label className={'pay' + (form.payment === 'cod' ? ' on' : '')}>
              <input type="radio" name="payment" checked={form.payment === 'cod'} onChange={() => setForm({ ...form, payment: 'cod' })} />
              <span><strong>Cash on delivery</strong><small>Pay when your food arrives</small></span>
            </label>
          </div>

          {error && <p className="err">{error}</p>}
          <button className="primary wide" disabled={!valid || busy}>
            {busy ? 'Processing...' : form.payment === 'online' ? `Pay ${inr(bill.total)}` : `Place order · ${inr(bill.total)}`}
          </button>
        </form>

        <aside className="card summary">
          <h2>Order summary</h2>
          <ul>
            {lines.map((l) => (
              <li key={l.key}><span>{l.qty} × {l.name} <small className="muted">({l.size})</small></span><b>{inr(l.price * l.qty)}</b></li>
            ))}
          </ul>
          <dl className="bill">
            <div><dt>Item total</dt><dd>{inr(bill.subtotal)}</dd></div>
            {bill.discount > 0 && <div className="ok"><dt>Coupon {couponCode}</dt><dd>− {inr(bill.discount)}</dd></div>}
            <div><dt>Delivery</dt><dd>{bill.deliveryFee === 0 ? 'FREE' : inr(bill.deliveryFee)}</dd></div>
            <div><dt>Packaging</dt><dd>{inr(bill.packaging)}</dd></div>
            <div><dt>GST</dt><dd>{inr(bill.gst)}</dd></div>
            <div className="total"><dt>Total</dt><dd>{inr(bill.total)}</dd></div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
