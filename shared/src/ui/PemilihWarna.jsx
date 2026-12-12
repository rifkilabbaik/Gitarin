import { useEffect, useRef, useState } from 'react';
import {
  NAMA_WARNA_BAWAAN,
  WARNA_BAWAAN,
  hexKeHsv,
  hitungWarnaTeks,
  hsvKeHex,
  validasiHex
} from '../palet.js';
import { Dialog } from './Dialog.jsx';

export function PemilihWarna({ terbuka, nilaiAwal, padaBatal, padaSimpan }) {
  const [hsv, setHsv] = useState(() => hexKeHsv(nilaiAwal || WARNA_BAWAAN));
  const [hexAktif, setHexAktif] = useState(() => validasiHex(nilaiAwal) || WARNA_BAWAAN);
  const [teksHex, setTeksHex] = useState(() => validasiHex(nilaiAwal) || WARNA_BAWAAN);

  const refSv = useRef(null);
  const refHue = useRef(null);

  useEffect(() => {
    if (!terbuka) return;
    const awal = validasiHex(nilaiAwal) || WARNA_BAWAAN;
    setHsv(hexKeHsv(awal));
    setHexAktif(awal);
    setTeksHex(awal);
  }, [terbuka, nilaiAwal]);

  const teksKontras = hitungWarnaTeks(hexAktif);

  const perbaruiHsv = (baru) => {
    const sah = {
      h: Math.max(0, Math.min(359, Math.round(baru.h))),
      s: Math.max(0, Math.min(100, Math.round(baru.s))),
      v: Math.max(0, Math.min(100, Math.round(baru.v)))
    };
    const hexBaru = hsvKeHex(sah.h, sah.s, sah.v);
    setHsv(sah);
    setHexAktif(hexBaru);
    setTeksHex(hexBaru);
  };

  const hitungSvDariPointer = (e) => {
    const rect = refSv.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    perbaruiHsv({ h: hsv.h, s: x * 100, v: (1 - y) * 100 });
  };

  const hitungHueDariPointer = (e) => {
    const rect = refHue.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    perbaruiHsv({ ...hsv, h: x * 359 });
  };

  const geserSv = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    hitungSvDariPointer(e);
  };

  const geserHue = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    hitungHueDariPointer(e);
  };

  const padaKeySv = (e) => {
    const langkah = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      perbaruiHsv({ ...hsv, s: hsv.s + langkah });
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      perbaruiHsv({ ...hsv, s: hsv.s - langkah });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      perbaruiHsv({ ...hsv, v: hsv.v + langkah });
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      perbaruiHsv({ ...hsv, v: hsv.v - langkah });
    }
  };

  const padaKeyHue = (e) => {
    const langkah = e.shiftKey ? 15 : 3;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      perbaruiHsv({ ...hsv, h: (hsv.h + langkah) % 360 });
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      perbaruiHsv({ ...hsv, h: (hsv.h - langkah + 360) % 360 });
    }
  };

  const padaUbahHex = (e) => {
    const mentah = e.target.value.toUpperCase();
    setTeksHex(mentah);
    const sah = validasiHex(mentah);
    if (sah) {
      setHexAktif(sah);
      setHsv(hexKeHsv(sah));
    }
  };

  const pakaiBawaan = () => {
    setHexAktif(WARNA_BAWAAN);
    setHsv(hexKeHsv(WARNA_BAWAAN));
    setTeksHex(WARNA_BAWAAN);
  };

  return (
    <Dialog terbuka={terbuka} judul="Pilih Warna" padaTutup={padaBatal}>
      <button type="button" className="ui-tombol-kecil" onClick={pakaiBawaan}>
        Warna Bawaan ({NAMA_WARNA_BAWAAN})
      </button>

      <div
        ref={refSv}
        className="ui-warna-sv"
        role="slider"
        tabIndex={0}
        aria-label="Kepekatan dan kecerahan warna"
        aria-valuetext={`Kepekatan ${hsv.s} persen, kecerahan ${hsv.v} persen`}
        style={{ backgroundColor: `hsl(${hsv.h}, 100%, 50%)` }}
        onPointerDown={geserSv}
        onPointerMove={(e) => {
          if (e.buttons > 0 || e.pointerType === 'touch') hitungSvDariPointer(e);
        }}
        onKeyDown={padaKeySv}
      >
        <div className="ui-warna-sv-putih" />
        <div className="ui-warna-sv-hitam" />
        <div
          className="ui-warna-kursor"
          style={{ left: `${hsv.s}%`, top: `${100 - hsv.v}%` }}
        />
      </div>

      <div
        ref={refHue}
        className="ui-warna-hue"
        role="slider"
        tabIndex={0}
        aria-label="Pita rona warna"
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={hsv.h}
        onPointerDown={geserHue}
        onPointerMove={(e) => {
          if (e.buttons > 0 || e.pointerType === 'touch') hitungHueDariPointer(e);
        }}
        onKeyDown={padaKeyHue}
      >
        <div
          className="ui-warna-hue-pegangan"
          style={{ left: `${(hsv.h / 359) * 100}%`, backgroundColor: `hsl(${hsv.h}, 100%, 50%)` }}
        />
      </div>

      <div className="ui-warna-baris-hex">
        <div
          className="ui-warna-contoh"
          style={{ backgroundColor: hexAktif, color: teksKontras }}
        >
          Aa
        </div>
        <input
          type="text"
          className="ui-input"
          value={teksHex}
          onChange={padaUbahHex}
          maxLength={7}
          aria-label="Kode warna hex"
          placeholder="#D97706"
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
        <button type="button" className="ui-tombol" onClick={padaBatal}>
          Batal
        </button>
        <button
          type="button"
          className="ui-tombol ui-tombol-utama"
          onClick={() => padaSimpan(hexAktif)}
        >
          Simpan
        </button>
      </div>
    </Dialog>
  );
}
