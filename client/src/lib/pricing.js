import { RESTAURANT } from '../data/menu.js';
import { OFFERS, isOfferActive } from '../data/offers.js';

export const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

export const lineKey = (itemId, sizeLabel) => `${itemId}__${sizeLabel}`;

export function cartSubtotal(lines) {
  return lines.reduce((s, l) => s + l.price * l.qty, 0);
}

/** Returns { ok, discount, reason, offer } for a coupon code against the cart. */
export function evaluateCoupon(code, lines, now = new Date()) {
  if (!code) return { ok: false, discount: 0, reason: '' };
  const offer = OFFERS.find((o) => o.code === code.trim().toUpperCase());
  if (!offer) return { ok: false, discount: 0, reason: 'Invalid coupon code' };
  if (!isOfferActive(offer, now)) return { ok: false, discount: 0, reason: 'This offer has expired', offer };
  const subtotal = cartSubtotal(lines);
  if (subtotal < offer.minOrder) {
    return { ok: false, discount: 0, reason: `Add items worth ${inr(offer.minOrder - subtotal)} more to use ${offer.code}`, offer };
  }
  if (offer.requiresCategory && !lines.some((l) => l.category === offer.requiresCategory)) {
    return { ok: false, discount: 0, reason: `${offer.code} needs a ${offer.requiresCategory} in your cart`, offer };
  }
  let discount = offer.type === 'percent' ? (subtotal * offer.value) / 100 : offer.value;
  if (offer.maxDiscount) discount = Math.min(discount, offer.maxDiscount);
  discount = Math.min(Math.round(discount), subtotal);
  return { ok: true, discount, reason: `You saved ${inr(discount)} with ${offer.code}`, offer };
}

export function computeBill(lines, couponCode) {
  const subtotal = cartSubtotal(lines);
  const coupon = evaluateCoupon(couponCode, lines);
  const discount = coupon.ok ? coupon.discount : 0;
  const afterDiscount = subtotal - discount;
  const deliveryFee = lines.length === 0 || subtotal >= RESTAURANT.freeDeliveryAbove ? 0 : RESTAURANT.deliveryFee;
  const packaging = lines.length === 0 ? 0 : RESTAURANT.packagingFee;
  const gst = Math.round((afterDiscount * RESTAURANT.gstPercent) / 100);
  const total = afterDiscount + deliveryFee + packaging + gst;
  return { subtotal, discount, deliveryFee, packaging, gst, total, coupon };
}
