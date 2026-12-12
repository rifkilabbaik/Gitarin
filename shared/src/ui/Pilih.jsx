import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Ikon } from './Ikon.jsx';

export function Pilih({
  nilai,
  pilihan = [],
  padaUbah,
  placeholder = 'Pilih',
  labelAkses = 'Pilihan',
  nonaktif = false
}) {
  const [terbuka, setTerbuka] = useState(false);
  const [kueri, setKueri] = useState('');
  const [indeksSorot, setIndeksSorot] = useState(0);
  const [gayaPanel, setGayaPanel] = useState(null);

  const idList = useId();
  const refPemicu = useRef(null);
  const refPanel = useRef(null);
  const refCari = useRef(null);

  const tampilCari = pilihan.length > 6;

  const tersaring = useMemo(() => {
    const teks = kueri.trim().toLowerCase();
    if (!teks) return pilihan;
    return pilihan.filter(
      (item) =>
        item.label.toLowerCase().includes(teks) ||
        (item.grup && item.grup.toLowerCase().includes(teks))
    );
  }, [pilihan, kueri]);

  const terkelompok = useMemo(() => {
    const hasil = [];
    let grupAktif = null;
    for (const item of tersaring) {
      if (item.grup && item.grup !== grupAktif) {
        grupAktif = item.grup;
        hasil.push({ jenis: 'grup', label: grupAktif });
      }
      hasil.push({ jenis: 'opsi', item });
    }
    return hasil;
  }, [tersaring]);

  const itemTerpilih = pilihan.find((item) => item.nilai === nilai);

  useLayoutEffect(() => {
    if (!terbuka || !refPemicu.current) return;

    const hitungPosisi = () => {
      const rect = refPemicu.current.getBoundingClientRect();
      const jarak = 6;
      const ruangBawah = window.innerHeight - rect.bottom - jarak - 12;
      const ruangAtas = rect.top - jarak - 12;
      const bukaAtas = ruangBawah < 220 && ruangAtas > ruangBawah;
      const tinggiMaks = Math.max(140, Math.min(320, bukaAtas ? ruangAtas : ruangBawah));

      setGayaPanel({
        left: Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8)),
        width: rect.width,
        maxHeight: tinggiMaks,
        ...(bukaAtas
          ? { bottom: window.innerHeight - rect.top + jarak }
          : { top: rect.bottom + jarak })
      });
    };

    hitungPosisi();
    window.addEventListener('resize', hitungPosisi);
    window.addEventListener('scroll', hitungPosisi, true);
    return () => {
      window.removeEventListener('resize', hitungPosisi);
      window.removeEventListener('scroll', hitungPosisi, true);
    };
  }, [terbuka]);

  useEffect(() => {
    if (!terbuka) return;
    const indeksAwal = Math.max(
      0,
      tersaring.findIndex((item) => item.nilai === nilai)
    );
    setIndeksSorot(indeksAwal);

    const timer = window.requestAnimationFrame(() => {
      if (tampilCari && refCari.current) {
        refCari.current.focus();
      }
      const aktifEl = refPanel.current?.querySelector('[aria-selected="true"]');
      if (aktifEl) aktifEl.scrollIntoView({ block: 'nearest' });
    });

    const padaKlikLuar = (e) => {
      if (
        refPemicu.current?.contains(e.target) ||
        refPanel.current?.contains(e.target)
      ) {
        return;
      }
      setTerbuka(false);
    };

    const padaEscape = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setTerbuka(false);
        setKueri('');
        refPemicu.current?.focus();
      }
    };

    document.addEventListener('pointerdown', padaKlikLuar);
    window.addEventListener('keydown', padaEscape, true);
    return () => {
      window.cancelAnimationFrame(timer);
      document.removeEventListener('pointerdown', padaKlikLuar);
      window.removeEventListener('keydown', padaEscape, true);
    };
  }, [terbuka, tampilCari, nilai, tersaring]);

  const tutup = () => {
    setTerbuka(false);
    setKueri('');
    refPemicu.current?.focus();
  };

  const pilihItem = (item) => {
    if (!item) return;
    padaUbah(item.nilai);
    tutup();
  };

  const padaTombol = (e) => {
    if (!terbuka) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setTerbuka(true);
      }
      return;
    }

    if (e.key === 'Escape') {
      // Hentikan propagasi agar Escape hanya menutup dropdown, bukan dialog di belakangnya
      e.preventDefault();
      e.stopPropagation();
      tutup();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndeksSorot((prev) => (tersaring.length ? (prev + 1) % tersaring.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndeksSorot((prev) =>
        tersaring.length ? (prev - 1 + tersaring.length) % tersaring.length : 0
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (tersaring[indeksSorot]) pilihItem(tersaring[indeksSorot]);
    }
  };

  return (
    <div className="ui-pilih-bungkus">
      <button
        ref={refPemicu}
        type="button"
        className="ui-pilih-pemicu"
        disabled={nonaktif}
        role="combobox"
        aria-label={labelAkses}
        aria-expanded={terbuka}
        aria-controls={idList}
        onClick={() => setTerbuka((v) => !v)}
        onKeyDown={padaTombol}
      >
        <span className="ui-pilih-label-teks">
          {itemTerpilih ? itemTerpilih.label : placeholder}
        </span>
        <Ikon nama={terbuka ? 'bukaAtas' : 'bukaBawah'} kecil />
      </button>

      {terbuka &&
        gayaPanel &&
        createPortal(
          <div
            ref={refPanel}
            className="ui-pilih-panel"
            style={gayaPanel}
            onKeyDown={padaTombol}
          >
            {tampilCari && (
              <div className="ui-pilih-cari-bungkus">
                <input
                  ref={refCari}
                  type="text"
                  className="ui-input"
                  value={kueri}
                  onChange={(e) => {
                    setKueri(e.target.value);
                    setIndeksSorot(0);
                  }}
                  placeholder="Cari..."
                  aria-label="Cari pilihan"
                />
              </div>
            )}

            <div id={idList} role="listbox" className="ui-pilih-daftar">
              {tersaring.length === 0 ? (
                <div className="ui-teks-samar" style={{ padding: '0.75rem' }}>
                  Tidak ada hasil.
                </div>
              ) : (
                terkelompok.map((baris, idx) => {
                  if (baris.jenis === 'grup') {
                    return (
                      <div key={`g-${baris.label}-${idx}`} className="ui-pilih-grup">
                        {baris.label}
                      </div>
                    );
                  }
                  const opsi = baris.item;
                  const posisi = tersaring.indexOf(opsi);
                  const terpilih = opsi.nilai === nilai;
                  const sorot = posisi === indeksSorot;
                  return (
                    <button
                      key={opsi.nilai}
                      type="button"
                      role="option"
                      aria-selected={terpilih}
                      className={`ui-pilih-opsi${terpilih ? ' terpilih' : ''}${sorot ? ' sorot' : ''}`}
                      onMouseEnter={() => setIndeksSorot(posisi)}
                      onClick={() => pilihItem(opsi)}
                    >
                      <span>{opsi.label}</span>
                      {terpilih && <Ikon nama="centang" kecil />}
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
