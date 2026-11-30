import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Razorpay from 'razorpay';

// Single source of truth for prices and offers: the same files the UI uses.
import { MENU, RESTAURANT } from '../client/src/data/menu.js';
import { OFFERS, isOfferActive } from '../client/src/data/offers.js';
import { computeBill } from '../client/src/lib/pricing.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4000;
const DATA_DIR = path.join(__dirname, 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const ADMIN_KEY = process.env.ADMIN_KEY || 'change-me';

const RZP_KEY_ID = process.env.RAZORPAY_KEY_ID;
const RZP_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;
const DEMO_MODE = !RZP_KEY_ID || !RZP_KEY_SECRET;
const razorpay = DEMO_MODE ? null : new Razorpay({ key_id: RZP_KEY_ID, key_secret: RZP_KEY_SECRET });

// ---------- tiny JSON-file order store ----------
fs.mkdirSync(DATA_DIR, { recursive: true });
let orders = {};
try { orders = JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8')); } catch { orders = {}; }
const persist = () => fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
const newOrderId = () => 'HMD' + Date.now().toString(36).toUpperCase() + crypto.randomInt(100, 999);

// ---------- helpers ----------
function buildLines(items) {
  if (!Array.isArray(items) || items.length === 0) throw new Error('Cart is empty');
  return items.map((it) => {
    const m = MENU.find((x) => x.id === it.id);
    if (!m || m.askPrice) throw new Error(`Item not available for online order: ${it.id}`);
    const size = m.sizes.find((s) => s.label === it.size);
    if (!size) throw new Error(`Invalid size for ${m.name}`);
    const qty = Number(it.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 50) throw new Error(`Invalid quantity for ${m.name}`);
    return { id: m.id, name: m.name, size: size.label, price: size.price, qty, veg: m.veg, category: m.category };
  });
}

function validateCustomer(c = {}, mode) {
  if (!c.name || c.name.trim().length < 2) throw new Error('Please enter your name');
  if (!/^[6-9]\d{9}$/.test(c.phone || '')) throw new Error('Please enter a valid 10-digit mobile number');
  if (mode === 'delivery' && (!c.address || c.address.trim().length < 10)) throw new Error('Please enter a full delivery address');
  return {
    name: c.name.trim(), phone: c.phone.trim(),
    address: (c.address || '').trim(), landmark: (c.landmark || '').trim(), notes: (c.notes || '').trim().slice(0, 200),
  };
}

const publicOrder = (o) => ({
  orderId: o.orderId, status: o.status, mode: o.mode, payment: o.payment, items: o.items,
  subtotal: o.subtotal, discount: o.discount, deliveryFee: o.deliveryFee, packaging: o.packaging, gst: o.gst,
  total: o.total, couponCode: o.couponCode, paymentId: o.paymentId || null, demo: !!o.demo, createdAt: o.createdAt,
});

// ---------- app ----------
const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true, demo: DEMO_MODE }));
app.get('/api/menu', (_req, res) => res.json({ restaurant: RESTAURANT, menu: MENU }));
app.get('/api/offers', (_req, res) => res.json(OFFERS.filter((o) => isOfferActive(o))));

app.post('/api/orders', async (req, res) => {
  try {
    const { items, couponCode, customer, mode = 'delivery', payment = 'online' } = req.body || {};
    if (!['delivery', 'pickup'].includes(mode)) throw new Error('Invalid order mode');
    if (!['online', 'cod'].includes(payment)) throw new Error('Invalid payment method');

    const lines = buildLines(items);
    const cust = validateCustomer(customer, mode);
    const bill = computeBill(lines, couponCode || '');
    if (couponCode && !bill.coupon.ok) throw new Error(bill.coupon.reason || 'Coupon not applicable');
    if (bill.total < 1) throw new Error('Order total too small');

    const order = {
      orderId: newOrderId(),
      status: 'created',
      mode, payment,
      items: lines,
      customer: cust,
      couponCode: bill.coupon.ok ? bill.coupon.offer.code : null,
      subtotal: bill.subtotal, discount: bill.discount, deliveryFee: bill.deliveryFee,
      packaging: bill.packaging, gst: bill.gst, total: bill.total,
      createdAt: new Date().toISOString(),
    };

    if (payment === 'online') {
      if (DEMO_MODE) {
        order.demo = true;
      } else {
        const rzp = await razorpay.orders.create({
          amount: Math.round(order.total * 100), // paise
          currency: 'INR',
          receipt: order.orderId,
          notes: { customer: cust.name, phone: cust.phone },
        });
        order.razorpayOrderId = rzp.id;
      }
    }

    orders[order.orderId] = order;
    persist();

    res.json({
      orderId: order.orderId,
      amount: Math.round(order.total * 100),
      currency: 'INR',
      total: order.total,
      demo: !!order.demo,
      keyId: RZP_KEY_ID || null,
      razorpayOrderId: order.razorpayOrderId || null,
    });
  } catch (err) {
    console.error('create order failed:', err.message);
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/payments/verify', (req, res) => {
  const { orderId, demo, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  const order = orders[orderId];
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (order.status === 'paid') return res.json(publicOrder(order));

  if (order.demo) {
    if (!demo) return res.status(400).json({ error: 'Demo order expects a demo confirmation' });
    order.status = 'paid';
    order.paymentId = 'demo_' + crypto.randomBytes(5).toString('hex');
    persist();
    return res.json(publicOrder(order));
  }

  if (razorpay_order_id !== order.razorpayOrderId) return res.status(400).json({ error: 'Order mismatch' });
  const expected = crypto
    .createHmac('sha256', RZP_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');
  const ok = expected.length === String(razorpay_signature).length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(String(razorpay_signature)));
  if (!ok) {
    order.status = 'payment_failed';
    persist();
    return res.status(400).json({ error: 'Payment verification failed' });
  }
  order.status = 'paid';
  order.paymentId = razorpay_payment_id;
  persist();
  res.json(publicOrder(order));
});

app.post('/api/payments/cod', (req, res) => {
  const order = orders[req.body?.orderId];
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (order.payment !== 'cod') return res.status(400).json({ error: 'Not a cash-on-delivery order' });
  order.status = 'confirmed';
  persist();
  res.json(publicOrder(order));
});

// Razorpay webhook (optional but recommended): set RAZORPAY_WEBHOOK_SECRET and point
// the dashboard webhook to POST /api/payments/webhook with the "payment.captured" event.
app.post('/api/payments/webhook', express.raw({ type: '*/*' }), (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return res.status(501).json({ error: 'Webhook secret not configured' });
  const sig = req.headers['x-razorpay-signature'];
  const expected = crypto.createHmac('sha256', secret).update(req.body).digest('hex');
  if (sig !== expected) return res.status(400).json({ error: 'Bad signature' });
  const event = JSON.parse(req.body.toString());
  if (event.event === 'payment.captured') {
    const rzpOrderId = event.payload.payment.entity.order_id;
    const order = Object.values(orders).find((o) => o.razorpayOrderId === rzpOrderId);
    if (order && order.status !== 'paid') {
      order.status = 'paid';
      order.paymentId = event.payload.payment.entity.id;
      persist();
    }
  }
  res.json({ received: true });
});

app.get('/api/orders/:id', (req, res) => {
  const order = orders[req.params.id];
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(publicOrder(order));
});

// Simple kitchen view: GET /api/admin/orders?key=ADMIN_KEY
app.get('/api/admin/orders', (req, res) => {
  if (req.query.key !== ADMIN_KEY) return res.status(401).json({ error: 'Unauthorized' });
  const list = Object.values(orders).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(list);
});

// Serve the built client in production (npm run build in /client first)
const dist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.listen(PORT, () => {
  console.log(`Halli Mane Dhaba API on http://localhost:${PORT}`);
  console.log(DEMO_MODE
    ? 'Payments: DEMO mode (no Razorpay keys found; online payments are simulated)'
    : `Payments: Razorpay LIVE with key ${RZP_KEY_ID}`);
});
