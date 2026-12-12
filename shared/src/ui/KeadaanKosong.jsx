import { Ikon } from './Ikon.jsx';

export function KeadaanKosong({ ikon = 'musik', teks, labelAksi, padaAksi }) {
  return (
    <div className="ui-kosong">
      <Ikon nama={ikon} />
      <div className="ui-teks-samar">{teks}</div>
      {labelAksi && padaAksi && (
        <button type="button" className="ui-tombol-kecil aktif" onClick={padaAksi}>
          {labelAksi}
        </button>
      )}
    </div>
  );
}
