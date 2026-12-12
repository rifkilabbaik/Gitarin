export function DiagramFret({ chord, capo = 0 }) {
  if (!chord || !Array.isArray(chord.fret)) return null;

  const fretAktif = chord.fret.filter((f) => f > 0);
  const fretMin = fretAktif.length > 0 ? Math.min(...fretAktif) : 1;
  const fretMaks = fretAktif.length > 0 ? Math.max(...fretAktif) : 3;
  const fretDasar = fretMaks > 4 ? fretMin : 1;

  const xSenar = [16, 28, 40, 52, 64, 76];
  const yFret = [16, 30, 44, 58, 72];

  const senarBarre = chord.gantung
    ? chord.fret
        .map((f, idx) => (f === fretDasar ? idx : -1))
        .filter((idx) => idx >= 0)
    : [];

  return (
    <svg
      width="98"
      height="80"
      viewBox="0 0 98 80"
      fill="none"
      role="img"
      aria-label={`Diagram fret ${chord.nama}${capo > 0 ? ` capo ${capo}` : ''}`}
    >
      {fretDasar > 1 && (
        <text
          x="84"
          y="27"
          fill="var(--text-muted)"
          fontSize="10"
          fontWeight="800"
          fontFamily="var(--font-isi)"
        >
          {fretDasar}fr
        </text>
      )}

      {yFret.map((y, idx) => (
        <line
          key={y}
          x1="16"
          y1={y}
          x2="76"
          y2={y}
          stroke="currentColor"
          strokeOpacity={idx === 0 && fretDasar === 1 ? 0.9 : 0.3}
          strokeWidth={idx === 0 && fretDasar === 1 ? 3 : 1.2}
        />
      ))}

      {xSenar.map((x) => (
        <line
          key={x}
          x1={x}
          y1="16"
          x2={x}
          y2="72"
          stroke="currentColor"
          strokeOpacity="0.4"
          strokeWidth="1.2"
        />
      ))}

      {senarBarre.length >= 2 && (
        <rect
          x={xSenar[senarBarre[0]] - 4.5}
          y={yFret[0] + 2.5}
          width={xSenar[senarBarre[senarBarre.length - 1]] - xSenar[senarBarre[0]] + 9}
          height="9"
          rx="4.5"
          fill="var(--primary)"
        />
      )}

      {chord.fret.map((fret, idx) => {
        const x = xSenar[idx];
        if (fret < 0) {
          return (
            <text
              key={`m-${idx}`}
              x={x}
              y="10"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="9"
              fontWeight="800"
            >
              x
            </text>
          );
        }
        if (fret === 0) {
          return (
            <circle
              key={`o-${idx}`}
              cx={x}
              cy="7.5"
              r="3"
              stroke="var(--text-muted)"
              strokeWidth="1.4"
            />
          );
        }
        const relatif = fret - fretDasar;
        if (relatif < 0 || relatif > 3) return null;
        if (senarBarre.length >= 2 && fret === fretDasar) return null;
        const cy = yFret[relatif] + 7;
        return <circle key={`f-${idx}`} cx={x} cy={cy} r="4.5" fill="var(--primary)" />;
      })}
    </svg>
  );
}
