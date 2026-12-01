import { RESTAURANT, MENU } from '../data/menu.js';
import DishImage from './DishImage.jsx';

export default function Overview() {
  const popular = MENU.filter((m) => m.popular).slice(0, 8);
  return (
    <>
      <section className="overview" id="overview">
        <h2>About {RESTAURANT.name}</h2>
        <div className="overview-grid">
          <div>
            <h4>Cuisines</h4>
            <p className="chips">{RESTAURANT.cuisines.map((c) => <span key={c}>{c}</span>)}</p>
            <h4>Average cost</h4>
            <p>₹{RESTAURANT.costForTwo} for two people (approx.)</p>
            <h4>More info</h4>
            <p className="chips"><span>✓ Home delivery</span><span>✓ Takeaway</span><span>✓ Family dining</span><span>✓ Tandoor</span></p>
          </div>
          <div>
            <h4>Address</h4>
            <p>{RESTAURANT.address}</p>
            <h4>Timings</h4>
            <p>{RESTAURANT.hours}</p>
            <h4>Call</h4>
            <p><a href={`tel:${RESTAURANT.phone.replace(/\s/g, '')}`}>{RESTAURANT.phone}</a></p>
          </div>
        </div>
      </section>

      <section className="gallery" id="photos">
        <h2>Photos</h2>
        <div className="gallery-grid">
          {popular.map((m) => (
            <figure key={m.id}>
              <DishImage item={m} emoji="🍛" className="gallery-img" />
              <figcaption>{m.name}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </>
  );
}
