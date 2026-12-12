import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Ikon } from './Ikon.jsx';

export function Dialog({ terbuka, judul, padaTutup, children }) {
  useEffect(() => {
    if (!terbuka) return;
    const padaKey = (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented) {
        padaTutup();
      }
    };
    window.addEventListener('keydown', padaKey);
    return () => window.removeEventListener('keydown', padaKey);
  }, [terbuka, padaTutup]);

  if (!terbuka) return null;

  return createPortal(
    <div
      className="ui-lapisan"
      role="dialog"
      aria-modal="true"
      aria-label={judul}
      onClick={(e) => {
        if (e.target === e.currentTarget) padaTutup();
      }}
    >
      <div className="ui-dialog">
        <div className="ui-dialog-kepala">
          <h2 className="ui-judul" style={{ fontSize: '1.15rem' }}>{judul}</h2>
          <button
            type="button"
            className="ui-tombol-bulat"
            onClick={padaTutup}
            aria-label="Tutup"
          >
            <Ikon nama="tutup" kecil />
          </button>
        </div>
        <div className="ui-dialog-isi">{children}</div>
      </div>
    </div>,
    document.body
  );
}
