import type { CSSProperties } from 'react';

type Point = readonly [number, number];

// Simplified silhouette for the cohort illustration, in viewBox coordinates.
const MAINLAND: readonly Point[] = [
  [91, 9], [109, 13], [120, 8], [130, 16], [126, 27], [137, 34],
  [129, 46], [143, 57], [152, 71], [172, 83], [185, 92], [201, 95],
  [217, 88], [226, 93], [239, 90], [240, 77], [257, 72], [270, 64],
  [286, 68], [276, 84], [265, 90], [260, 106], [251, 119], [245, 112],
  [247, 97], [235, 103], [224, 100], [216, 113], [208, 108], [205, 126],
  [190, 133], [184, 145], [171, 151], [157, 166], [143, 173], [138, 188],
  [133, 205], [119, 221], [112, 235], [102, 228], [94, 213], [85, 196],
  [80, 179], [75, 160], [67, 141], [61, 126], [50, 137], [34, 128],
  [24, 115], [42, 109], [32, 102], [48, 95], [54, 81], [65, 67],
  [73, 54], [89, 48], [91, 36], [81, 24],
];

function isInMainland(x: number, y: number) {
  let inside = false;
  for (let i = 0, j = MAINLAND.length - 1; i < MAINLAND.length; j = i++) {
    const [aX, aY] = MAINLAND[i];
    const [bX, bY] = MAINLAND[j];
    if ((aY > y) !== (bY > y) && x < ((bX - aX) * (y - aY)) / (bY - aY) + aX) {
      inside = !inside;
    }
  }
  return inside;
}

const DOTS: Point[] = [];
for (let y = 10; y < 235; y += 7) {
  for (let x = 24 + (y % 2) * 3.5; x < 286; x += 7) {
    if (isInMainland(x, y)) DOTS.push([x, y]);
  }
}
DOTS.push([219, 186], [222, 194], [224, 206], [228, 218]);

// Spread the representative subset across the map without implying regional results.
const SUBSET_ORDER = DOTS.map(([x, y], index) => ({
  index,
  rank: Math.sin(x * 12.9898 + y * 78.233),
})).sort((a, b) => a.rank - b.rank);

interface IndiaDotMapProps {
  mode: 'cohort' | 'subset' | 'peers';
  subsetPercent?: number;
  beaconVisible?: boolean;
}

export function IndiaDotMap({ mode, subsetPercent = 2, beaconVisible = false }: IndiaDotMapProps) {
  const highlighted = new Set(
    SUBSET_ORDER.slice(0, Math.round(DOTS.length * subsetPercent / 100)).map(({ index }) => index)
  );

  return (
    <svg
      className="india-dot-map"
      data-mode={mode}
      viewBox="17 4 275 235"
      role={beaconVisible ? 'img' : undefined}
      aria-label={beaconVisible ? 'A glowing You marker among student peers on a dotted map of India' : undefined}
      aria-hidden={!beaconVisible}
    >
      <g className="india-dot-map-field">
        {DOTS.map(([x, y], index) => (
          <circle
            key={index}
            className={highlighted.has(index) ? 'india-map-dot india-map-dot--subset' : 'india-map-dot'}
            cx={x}
            cy={y}
            r="1.65"
            style={{ '--dot-light-delay': `${(y + x * 0.25) * 2.6}ms` } as CSSProperties}
          />
        ))}
      </g>
      {beaconVisible && (
        <g className="india-map-beacon" transform="translate(119 125)">
          <circle className="india-map-beacon-halo" r="13" />
          <circle className="india-map-beacon-core" r="4.5" />
          <path d="M10 0h15" />
          <text x="30" y="4">You</text>
        </g>
      )}
    </svg>
  );
}
