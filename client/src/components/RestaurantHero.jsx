import { RESTAURANT, MENU } from '../data/menu.js';
import DishImage from './DishImage.jsx';

function Rating({ value, count, label }) {
  return (
    <div className="rating">
      <span className="rating-pill">{value} ★</span>
      <span className="rating-meta"><b>{count}</b><small>{label}</small></span>
    </div>
  );
}

export default function RestaurantHero() {
  const photos = RESTAURANT.heroPhotos
    .map((id) => MENU.find((m) => m.id === id))
    .filter(Boolean);

  return (
    <section className="rest" id="top">
      <div className="container">
        <nav className="crumbs" aria-label="Breadcrumb">
          <span>Home</span> › <span>{RESTAURANT.area}</span> › <span>{RESTAURANT.name}</span>
        </nav>

        <div className="rest-top">
          <div className="rest-info">
            <h1>{RESTAURANT.name}</h1>
            <p className="rest-cuisines">{RESTAURANT.cuisines.join(', ')}</p>
            <p className="muted">{RESTAURANT.address}</p>
            <p className="rest-hours">
              <span className="open">Open now</span> · {RESTAURANT.hours}
              <span className="sep">|</span>
              <a href={`tel:${RESTAURANT.phone.replace(/\s/g, '')}`}>{RESTAURANT.phone}</a>
            </p>
            <div className="rest-ratings">
              <Rating value={RESTAURANT.rating} count={RESTAURANT.ratingCount} label="Dining Ratings" />
              <Rating value={RESTAURANT.deliveryRating} count={RESTAURANT.deliveryRatingCount} label="Delivery Ratings" />
            </div>
          </div>

          <div className="rest-photos" aria-label="Restaurant photos">
            {photos.map((p, i) => (
              <figure key={p.id} className={'photo p' + (i + 1)}>
                <DishImage item={p} emoji="🍛" className="photo-img" />
                {i >= 2 && <figcaption className={i === photos.length - 1 ? '' : 'mobile-only'}>View gallery</figcaption>}
              </figure>
            ))}
          </div>
        </div>

        <div className="rest-quick">
          <span><b>{RESTAURANT.deliveryTime}</b> delivery</span>
          <span><b>₹{RESTAURANT.costForTwo}</b> for two</span>
          <span><b>Free delivery</b> above ₹{RESTAURANT.freeDeliveryAbove}</span>
          <span><b>Pure dhaba</b> style cooking</span>
        </div>

        <div className="tabs" role="tablist">
          <a className="tab active" href="#order" role="tab">Order Online</a>
          <a className="tab" href="#overview" role="tab">Overview</a>
          <a className="tab" href="#photos" role="tab">Photos</a>
        </div>
      </div>
    </section>
  );
}
