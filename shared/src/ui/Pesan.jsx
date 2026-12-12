export function Pesan({ teks, varian = 'biasa', labelAksi, padaAksi }) {
  const kelas =
    varian === 'bahaya'
      ? ' ui-pesan-bahaya'
      : varian === 'peringatan'
        ? ' ui-pesan-peringatan'
        : '';
  return (
    <div className={`ui-pesan${kelas}`} role="status">
      <span>{teks}</span>
      {labelAksi && padaAksi && (
        <button type="button" className="ui-tombol-kecil" onClick={padaAksi}>
          {labelAksi}
        </button>
      )}
    </div>
  );
}
