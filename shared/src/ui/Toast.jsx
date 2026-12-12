export function Toast({ teks }) {
  if (!teks) return null;
  return (
    <div className="ui-toast-wadah" role="status" aria-live="polite">
      <div className="ui-toast">{teks}</div>
    </div>
  );
}
