export default function CategoryNav({ categories, counts, activeId, vegOnly, onVegToggle }) {
  const visible = categories.filter((c) => counts[c.id] > 0);
  return (
    <aside className="catnav">
      <label className="veg-toggle">
        <input type="checkbox" checked={vegOnly} onChange={(e) => onVegToggle(e.target.checked)} />
        <span className="switch" />
        <span className="veg-dot" /> Veg Only
      </label>
      <nav className="catlist" aria-label="Menu categories">
        {visible.map((c) => (
          <a key={c.id} href={'#cat-' + c.id} className={'catlink' + (activeId === c.id ? ' active' : '')}>
            <span>{c.name}</span>
            <small>{counts[c.id]}</small>
          </a>
        ))}
      </nav>
    </aside>
  );
}
