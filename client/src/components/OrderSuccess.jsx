import { inr } from '../lib/pricing.js';

export default function OrderSuccess({ order, onDone }) {
  return (
    <div className="container success">
      <div className="card center">
        <div className="tick">✓</div>
        <h2>Order placed!</h2>
        <p className="muted">Order ID <b>{order.orderId}</b></p>
        <p>
          {order.mode === 'pickup'
            ? 'Your food will be ready for pickup in about 25 minutes.'
            : 'Your food is being prepared and will reach you in 30–40 minutes.'}
        </p>
        <p className="muted small">
          {order.payment === 'cod'
            ? `Please keep ${inr(order.total)} ready for cash on delivery.`
            : `Paid ${inr(order.total)} online${order.paymentId ? ` · Payment ID ${order.paymentId}` : ''}.`}
          {order.demo && ' (Demo payment: no money was charged.)'}
        </p>
        <ul className="receipt">
          {order.items.map((l, i) => (
            <li key={i}><span>{l.qty} × {l.name} ({l.size})</span><b>{inr(l.price * l.qty)}</b></li>
          ))}
          {order.discount > 0 && <li className="ok"><span>Coupon {order.couponCode}</span><b>− {inr(order.discount)}</b></li>}
          <li className="total"><span>Total paid</span><b>{inr(order.total)}</b></li>
        </ul>
        <button className="primary" onClick={onDone}>Order more</button>
      </div>
    </div>
  );
}
