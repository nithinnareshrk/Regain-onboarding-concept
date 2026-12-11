import { memo, useId, type CSSProperties } from 'react';
import { INDIA_DOT_ROWS, INDIA_DOT_VIEWBOX } from '../data/indiaDotRows';

const DOTS = INDIA_DOT_ROWS.flatMap((row, y) =>
  row.flatMap((start, index) =>
    index % 2 === 0
      ? Array.from({ length: row[index + 1] }, (_, dx) => ({ x: start + dx + (y % 2) / 2, y }))
      : []
  )
);

// Spread representative highlights without implying regional exam results.
const SUBSET_ORDER = DOTS.map(({ x, y }, index) => ({
  index,
  rank: Math.sin(x * 12.9898 + y * 78.233),
})).sort((a, b) => a.rank - b.rank);

interface IndiaDotMapProps {
  mode: 'cohort' | 'subset' | 'peers';
  subsetPercent: number;
  secondaryPercent?: number;
  beaconVisible?: boolean;
}

export const IndiaDotMap = memo(function IndiaDotMap({
  mode,
  subsetPercent,
  secondaryPercent = 0,
  beaconVisible = false,
}: IndiaDotMapProps) {
  const glowId = useId();
  const primaryCount = Math.round(DOTS.length * subsetPercent / 100);
  const totalCount = Math.round(DOTS.length * (subsetPercent + secondaryPercent) / 100);
  const highlighted = new Set(SUBSET_ORDER.slice(0, primaryCount).map(({ index }) => index));
  const secondary = new Set(SUBSET_ORDER.slice(primaryCount, totalCount).map(({ index }) => index));

  return (
    <svg
      className="india-dot-map"
      data-mode={mode}
      viewBox={INDIA_DOT_VIEWBOX}
      role={beaconVisible ? 'img' : undefined}
      aria-label={beaconVisible ? 'A glowing You marker among student peers on a dotted map of India' : undefined}
      aria-hidden={!beaconVisible}
    >
      <defs>
        <radialGradient id={glowId}>
          <stop stopColor="var(--india-highlight)" stopOpacity=".8" />
          <stop offset=".45" stopColor="var(--india-highlight)" stopOpacity=".25" />
          <stop offset="1" stopColor="var(--india-highlight)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="india-dot-map-field">
        {DOTS.map(({ x, y }, index) => {
          const selected = highlighted.has(index);
          return (
            <circle
              key={index}
              className={`india-map-dot${selected ? ' india-map-dot--subset' : ''}${
                secondary.has(index) ? ' india-map-dot--secondary' : ''
              }`}
              cx={x}
              cy={y}
              r={selected ? 0.32 : 0.27}
              style={{
                '--dot-delay': `${Math.min(500, Math.hypot(x - 31, y - 34) * 8 + index % 9 * 9)}ms`,
                '--dot-x': `${(x - 31) * 0.085 + Math.sin(index * 2.3) * 2.5}px`,
                '--dot-y': `${(y - 34) * 0.085 + Math.cos(index * 1.7) * 2.5}px`,
              } as CSSProperties}
            />
          );
        })}
        {Array.from(highlighted, (index) => (
          <circle key={index} className="india-dot-bloom" cx={DOTS[index].x} cy={DOTS[index].y}
            r="1.45" fill={`url(#${glowId})`} />
        ))}
      </g>
      {beaconVisible && (
        <g className="india-map-beacon" transform="translate(30 40)">
          <circle className="india-map-beacon-halo" r="3.7" />
          <circle className="india-map-beacon-ring" r="2.1" />
          <circle className="india-map-beacon-ring india-map-beacon-ring--echo" r="2.1" />
          <circle className="india-map-beacon-core" r="1.12" />
          <circle r=".42" fill="#d3ffe2" />
          <path d="M2.7 0H6.4" />
          <text x="7.7" y="1.05">You</text>
        </g>
      )}
    </svg>
  );
});
