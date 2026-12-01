import { RESTAURANT } from '../data/menu.js';

export default function Header({ query, onQuery, cartCount, onCartOpen }) {
  return (
    <header className="header">
      <div className="container header-inner">
        <a className="brand" href="#top" aria-label={RESTAURANT.name}>
          <span className="brand-mark">HM</span>
          <strong>{RESTAURANT.name}</strong>
        </a>
        <div className="searchbar">
          <span className="loc">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.3 7 13 7 13s7-7.7 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/></svg>
            {RESTAURANT.area}
          </span>
          <span className="divider" />
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className="search-ico"><path fill="currentColor" d="M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 14 15.5l.3.3v.8l5 5 1.5-1.5-5-5Zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14Z"/></svg>
          <input
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search for dishes"
            aria-label="Search menu"
          />
          {query && <button className="link" onClick={() => onQuery('')}>Clear</button>}
        </div>
        <button className="cart-btn" onClick={onCartOpen} aria-label="Open cart">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM7.2 14.8 7 14l1-2h7.4a2 2 0 0 0 1.8-1l3.6-6.5L19 3.6 15.4 10H8.5L5.3 2H2v2h2l3.6 7.6L6.2 14a2 2 0 0 0 1.8 3h12v-2H7.4a.2.2 0 0 1-.2-.2Z"/></svg>
          <span>Cart</span>
          {cartCount > 0 && <em className="badge">{cartCount}</em>}
        </button>
      </div>
    </header>
  );
}
