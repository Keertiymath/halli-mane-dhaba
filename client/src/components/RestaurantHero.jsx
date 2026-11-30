import { RESTAURANT } from '../data/menu.js';

export default function RestaurantHero() {
  return (
    <section className="hero" id="top">
      <div className="container hero-inner">
        <div>
          <p className="eyebrow">Now delivering · Dine-in · Takeaway</p>
          <h1>{RESTAURANT.name}</h1>
          <p className="muted">{RESTAURANT.cuisines.join(' · ')}</p>
          <div className="hero-stats">
            <span className="stat"><strong>★ {RESTAURANT.rating}</strong><small>{RESTAURANT.ratingCount} ratings</small></span>
            <span className="stat"><strong>{RESTAURANT.deliveryTime}</strong><small>Delivery time</small></span>
            <span className="stat"><strong>₹{RESTAURANT.costForTwo}</strong><small>Cost for two</small></span>
          </div>
          <p className="chip-note">🛵 Free delivery on orders above ₹{RESTAURANT.freeDeliveryAbove}</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span>🍛</span><span>🍗</span><span>🫓</span><span>🍚</span>
        </div>
      </div>
    </section>
  );
}
