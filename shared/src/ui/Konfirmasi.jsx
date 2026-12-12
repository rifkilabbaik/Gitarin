import { Dialog } from './Dialog.jsx';

export function Konfirmasi({
  terbuka,
  judul,
  pesan,
  labelSetuju = 'Lanjutkan',
  labelBatal = 'Batal',
  bahaya = false,
  padaBatal,
  padaSetuju
}) {
  return (
    <Dialog terbuka={terbuka} judul={judul} padaTutup={padaBatal}>
      <p className="ui-teks-samar" style={{ margin: 0 }}>{pesan}</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
        <button type="button" className="ui-tombol" onClick={padaBatal}>
          {labelBatal}
        </button>
        <button
          type="button"
          className={`ui-tombol ${bahaya ? 'ui-tombol-bahaya' : 'ui-tombol-utama'}`}
          onClick={padaSetuju}
        >
          {labelSetuju}
        </button>
      </div>
    </Dialog>
  );
}
