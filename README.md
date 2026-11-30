# Halli Mane Dhaba · Online Ordering

A Zomato-style food ordering app for **Halli Mane Dhaba** (Authentic Family Restaurant & Dhaba).
Customers browse the full menu with photos, pick portion sizes, apply year-end coupons,
and pay online via Razorpay (UPI, cards, net banking, wallets) or choose cash on delivery.

```
halli-mane-dhaba/
├── client/   React + Vite frontend (menu, cart, offers, checkout)
│   └── src/data/menu.js     ← all dishes & prices (edit here)
│   └── src/data/offers.js   ← coupon codes & validity dates (edit here)
│   └── public/images/       ← drop your own dish photos here (<item-id>.jpg)
└── server/   Node + Express API (orders, Razorpay, coupon validation)
    └── .env.example         ← copy to .env and add your Razorpay keys
```

## Run it locally

```powershell
npm install
npm run install:all
npm run dev
```

Open http://localhost:5173. The API runs on http://localhost:4000.

Without Razorpay keys the server runs in **demo mode**: "Pay online" simulates a successful
payment so you can test the full flow. No money moves.

## Go live with payments

1. Create a Razorpay account at https://dashboard.razorpay.com and complete KYC.
2. Settings → API Keys → Generate key. Start with **Test mode** keys.
3. `copy server\.env.example server\.env` and paste `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
4. Restart the server. Checkout now opens the real Razorpay window.
   Test UPI id: `success@razorpay`. Test card: `4111 1111 1111 1111`, any future expiry, any CVV.
5. When happy, switch the dashboard to Live mode, generate live keys, and replace them in `.env`.
6. Optional: add a webhook in the dashboard pointing to `https://<your-domain>/api/payments/webhook`
   for the `payment.captured` event and set `RAZORPAY_WEBHOOK_SECRET`.

## Year-end offers

Edit `client/src/data/offers.js`. Each offer has a code, discount type (percent/flat),
cap, minimum order and validity dates. The server validates the same rules, so prices cannot
be changed from the browser.

| Code | Deal | Valid |
|------|------|-------|
| NEWYEAR25 | 25% off up to ₹150, min ₹499 | 1 Dec 2026 – 5 Jan 2027 |
| FLAT100 | ₹100 off, min ₹799 | 1 Dec 2026 – 5 Jan 2027 |
| BIRYANI50 | ₹50 off with any biryani, min ₹299 | 15 – 31 Dec 2026 |
| FIRSTORDER | 20% off up to ₹100, min ₹199 | 1 Dec 2026 – 31 Mar 2027 |

Free delivery above ₹499. Delivery ₹30, packaging ₹15, GST 5%. Change these in
`RESTAURANT` inside `client/src/data/menu.js`.

## Dish photos

Each dish shows a photo in this order of preference:

1. Your own photo at `client/public/images/<item-id>.jpg` (e.g. `chicken-biryani.jpg`)
2. A keyword-matched stock food photo (fetched from the internet)
3. A warm placeholder with the category icon

Item ids are in `client/src/data/menu.js`. Replace stock photos with real ones before going live.

## Kitchen view

`GET http://localhost:4000/api/admin/orders?key=<ADMIN_KEY>` lists all orders, newest first.
Orders are stored in `server/data/orders.json`.

## Deploy

- **Frontend + API on one server** (Render, Railway, a VPS): run `npm run build` then
  `npm start --prefix server`. The server serves the built client from `client/dist`.
- **Split**: deploy `client/` to Vercel/Netlify and `server/` anywhere Node runs, then set
  `CLIENT_ORIGIN` in `.env` and proxy `/api` to the server.

## Notes from the printed menu

- Bangada (mackerel) fries are priced "as per size" and are shown as call-to-order.
- Paneer Hyderabadi has no price on the printed menu. It is set to ₹140; please confirm.
