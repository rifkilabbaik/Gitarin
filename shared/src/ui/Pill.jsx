export function Pill({ children, varian = 'biasa', className = '' }) {
  const kelasVarian =
    varian === 'utama'
      ? ' ui-pill-utama'
      : varian === 'bahaya'
        ? ' ui-pill-bahaya'
        : varian === 'peringatan'
          ? ' ui-pill-peringatan'
          : '';
  return <span className={`ui-pill${kelasVarian}${className ? ` ${className}` : ''}`}>{children}</span>;
}
