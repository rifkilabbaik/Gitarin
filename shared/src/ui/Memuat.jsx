import { useEffect, useState } from 'react';

function gunakanTundaTampil(aktif, tundaMs = 300) {
  const [tampil, setTampil] = useState(tundaMs <= 0 ? aktif : false);

  useEffect(() => {
    if (!aktif) {
      setTampil(false);
      return undefined;
    }
    if (tundaMs <= 0) {
      setTampil(true);
      return undefined;
    }
    const id = window.setTimeout(() => setTampil(true), tundaMs);
    return () => window.clearTimeout(id);
  }, [aktif, tundaMs]);

  return tampil;
}

export function Memuat({
  jenis = 'spinner',
  aktif = true,
  tundaMs = 300,
  tinggi = '4.5rem',
  logo,
  label = 'Memuat'
}) {
  const tampil = gunakanTundaTampil(aktif, tundaMs);
  if (!tampil) return null;

  if (jenis === 'logo') {
    return (
      <div className="ui-memuat-penuh" role="status" aria-busy="true" aria-label={label}>
        <div className="ui-memuat-pantul">{logo}</div>
      </div>
    );
  }

  if (jenis === 'rangka') {
    return (
      <div
        className="ui-rangka"
        role="status"
        aria-busy="true"
        aria-label={label}
        style={{ height: tinggi, width: '100%' }}
      />
    );
  }

  return <span className="ui-spinner" role="status" aria-busy="true" aria-label={label} />;
}
