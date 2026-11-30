import { useState } from 'react';
import DishImage from './DishImage.jsx';
import { inr, lineKey } from '../lib/pricing.js';

function VegMark({ veg }) {
  return <span className={'vegmark ' + (veg ? 'veg' : 'nonveg')} title={veg ? 'Veg' : 'Non-veg'} />;
}

function DishCard({ item, emoji, cart, onAdd, onRemove }) {
  const [sizeIdx, setSizeIdx] = useState(item.sizes.length - 1 >= 0 ? 0 : -1);
  const size = item.sizes[sizeIdx];
  const qty = size ? cart[lineKey(item.id, size.label)]?.qty || 0 : 0;

  return (
    <article className="dish">
      <div className="dish-media">
        <DishImage item={item} emoji={emoji} className="dish-img" />
        {item.popular && <span className="tag">Bestseller</span>}
      </div>
      <div className="dish-body">
        <div className="dish-title">
          <VegMark veg={item.veg} />
          <h3>{item.name}</h3>
        </div>
        {item.desc && <p className="muted small">{item.desc}</p>}

        {item.askPrice ? (
          <p className="ask-price">Price as per size · call to order</p>
        ) : (
          <>
            {item.sizes.length > 1 && (
              <div className="sizes" role="radiogroup" aria-label="Portion size">
                {item.sizes.map((s, i) => (
                  <button
                    key={s.label}
                    role="radio"
                    aria-checked={i === sizeIdx}
                    className={'size' + (i === sizeIdx ? ' on' : '')}
                    onClick={() => setSizeIdx(i)}
                  >
                    {s.label} <b>{inr(s.price)}</b>
                  </button>
                ))}
              </div>
            )}
            <div className="dish-foot">
              <strong className="price">
                {inr(size.price)} {item.sizes.length === 1 && <small className="muted">/ {size.label.toLowerCase()}</small>}
              </strong>
              {qty === 0 ? (
                <button className="add" onClick={() => onAdd(item, size)}>ADD</button>
              ) : (
                <div className="stepper">
                  <button onClick={() => onRemove(item, size)} aria-label="Remove one">−</button>
                  <span>{qty}</span>
                  <button onClick={() => onAdd(item, size)} aria-label="Add one">+</button>
                </div>
              )}
            </div>
            {item.priceNote && <p className="note">{item.priceNote}</p>}
          </>
        )}
      </div>
    </article>
  );
}

export default function MenuSection({ category, items, cart, onAdd, onRemove }) {
  if (items.length === 0) return null;
  return (
    <section className="menu-section" id={'cat-' + category.id} data-cat={category.id}>
      <h2>{category.emoji} {category.name} <span className="count">({items.length})</span></h2>
      <div className="dish-grid">
        {items.map((it) => (
          <DishCard key={it.id} item={it} emoji={category.emoji} cart={cart} onAdd={onAdd} onRemove={onRemove} />
        ))}
      </div>
    </section>
  );
}
