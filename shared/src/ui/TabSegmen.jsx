export function TabSegmen({ nilai, pilihan = [], padaUbah, labelAkses = 'Pilihan tab' }) {
  return (
    <div
      className="ui-segmen"
      role="tablist"
      aria-label={labelAkses}
      style={{ gridTemplateColumns: `repeat(${pilihan.length}, 1fr)` }}
    >
      {pilihan.map((item) => {
        const aktif = item.nilai === nilai;
        return (
          <button
            key={item.nilai}
            type="button"
            role="tab"
            aria-selected={aktif}
            className={`ui-segmen-item${aktif ? ' aktif' : ''}`}
            onClick={() => padaUbah(item.nilai)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
