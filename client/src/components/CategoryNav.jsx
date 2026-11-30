export default function CategoryNav({ categories, activeId, vegOnly, onVegToggle }) {
  return (
    <nav className="catnav">
      <div className="container catnav-inner">
        <label className="veg-toggle">
          <input type="checkbox" checked={vegOnly} onChange={(e) => onVegToggle(e.target.checked)} />
          <span className="veg-dot" /> Veg only
        </label>
        <div className="catnav-scroll">
          {categories.map((c) => (
            <a key={c.id} href={'#cat-' + c.id} className={'chip' + (activeId === c.id ? ' active' : '')}>
              {c.emoji} {c.name}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
