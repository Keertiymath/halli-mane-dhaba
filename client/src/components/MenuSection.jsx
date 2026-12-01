import { useState } from 'react';
import DishImage from './DishImage.jsx';
import { inr, lineKey } from '../lib/pricing.js';

function VegMark({ veg }) {
  return <span className={'vegmark ' + (veg ? 'veg' : 'nonveg')} title={veg ? 'Veg' : 'Non-veg'} />;
}

function DishCard({ item, emoji, cart, onAdd, onRemove }) {
  const [sizeIdx, setSizeIdx] = useState(0);
  const size = item.sizes[sizeIdx];
  const qty = size ? cart[lineKey(item.id, size.label)]?.qty || 0 : 0;
  const from = item.sizes.length ? Math.min(...item.sizes.map((s) => s.price)) : null;

  return (
    <article className="dish">
      <div className="dish-body">
        <div className="dish-head">
          <VegMark veg={item.veg} />
          {item.popular && <span className="tag">★ Bestseller</span>}
        </div>
        <h3>{item.name}</h3>
        {item.askPrice ? (
          <p className="price muted">Price as per size</p>
        ) : (
          <p className="price">
            {item.sizes.length > 1 ? <>from {inr(from)}</> : inr(size.price)}
          </p>
        )}
        {item.desc && <p className="desc">{item.desc}</p>}

        {!item.askPrice && item.sizes.length > 1 && (
          <div className="sizes" role="radiogroup" aria-label="Portion size">
            {item.sizes.map((s, i) => (
              <button
                key={s.label}
                role="radio"
                aria-checked={i === sizeIdx}
                className={'size' + (i === sizeIdx ? ' on' : '')}
                onClick={() => setSizeIdx(i)}
              >
                {s.label} · {inr(s.price)}
              </button>
            ))}
          </div>
        )}
        {item.priceNote && <p className="note">{item.priceNote}</p>}
      </div>

      <div className="dish-media">
        <DishImage item={item} emoji={emoji} className="dish-img" />
        {item.askPrice ? (
          <span className="add disabled">CALL</span>
        ) : qty === 0 ? (
          <button className="add" onClick={() => onAdd(item, size)}>ADD <b>+</b></button>
        ) : (
          <div className="stepper">
            <button onClick={() => onRemove(item, size)} aria-label="Remove one">−</button>
            <span>{qty}</span>
            <button onClick={() => onAdd(item, size)} aria-label="Add one">+</button>
          </div>
        )}
      </div>
    </article>
  );
}

export default function MenuSection({ category, items, cart, onAdd, onRemove }) {
  if (items.length === 0) return null;
  return (
    <section className="menu-section" id={'cat-' + category.id} data-cat={category.id}>
      <h2>{category.name} <span className="count">({items.length})</span></h2>
      <div className="dish-list">
        {items.map((it) => (
          <DishCard key={it.id} item={it} emoji={category.emoji} cart={cart} onAdd={onAdd} onRemove={onRemove} />
        ))}
      </div>
    </section>
  );
}
