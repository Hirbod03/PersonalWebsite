import { CORNER_RADIUS } from './data.js';

// Line markings for each surface, drawn in metres in the pitch's own space:
// x runs along the length (0 → L), y across the width (0 → W).
// Each "end" is drawn once and mirrored for the other half.

const line = { fill: 'none', vectorEffect: 'non-scaling-stroke' };

function Mirror({ L, children }) {
  return (
    <>
      <g>{children}</g>
      <g transform={`translate(${L} 0) scale(-1 1)`}>{children}</g>
    </>
  );
}

function Spot({ x, y, r = 0.25 }) {
  return <circle cx={x} cy={y} r={r} fill="currentColor" stroke="none" />;
}

/* Association football (Law 1) */
function Football({ L, W }) {
  const cy = W / 2;
  // Penalty arc: radius 9.15 from the penalty mark (11 m), outside the 16.5 m line
  const arcHalf = Math.sqrt(9.15 ** 2 - 5.5 ** 2);
  return (
    <g style={line}>
      <line x1={L / 2} y1={0} x2={L / 2} y2={W} />
      <circle cx={L / 2} cy={cy} r={9.15} />
      <Spot x={L / 2} y={cy} />
      <Mirror L={L}>
        <rect x={0} y={cy - 20.16} width={16.5} height={40.32} />
        <rect x={0} y={cy - 9.16} width={5.5} height={18.32} />
        <Spot x={11} y={cy} />
        <path d={`M16.5 ${cy - arcHalf} A9.15 9.15 0 0 1 16.5 ${cy + arcHalf}`} />
        <rect x={-1.6} y={cy - 3.66} width={1.6} height={7.32} />
        <path d={`M1 0 A1 1 0 0 1 0 1`} />
        <path d={`M0 ${W - 1} A1 1 0 0 1 1 ${W}`} />
      </Mirror>
    </g>
  );
}

/* Futsal: penalty area is two 6 m quarter circles joined by a 3 m line */
function Futsal({ L, W }) {
  const cy = W / 2;
  return (
    <g style={line}>
      <line x1={L / 2} y1={0} x2={L / 2} y2={W} />
      <circle cx={L / 2} cy={cy} r={3} />
      <Spot x={L / 2} y={cy} r={0.12} />
      <Mirror L={L}>
        <path d={`M0 ${cy - 7.5} A6 6 0 0 1 6 ${cy - 1.5} L6 ${cy + 1.5} A6 6 0 0 1 0 ${cy + 7.5}`} />
        <Spot x={6} y={cy} r={0.12} />
        <Spot x={10} y={cy} r={0.12} />
        <rect x={-1} y={cy - 1.5} width={1} height={3} />
        <path d={`M0.25 0 A0.25 0.25 0 0 1 0 0.25`} />
        <path d={`M0 ${W - 0.25} A0.25 0.25 0 0 1 0.25 ${W}`} />
      </Mirror>
    </g>
  );
}

/* American football: 10-yard end zones and a line every 5 yards */
function American({ L, W }) {
  const yd = 0.9144;
  const end = 10 * yd;
  const lines = Array.from({ length: 19 }, (_, i) => end + (i + 1) * 5 * yd);
  return (
    <g style={line}>
      <rect x={0} y={0} width={end} height={W} fill="currentColor" fillOpacity={0.08} />
      <rect x={L - end} y={0} width={end} height={W} fill="currentColor" fillOpacity={0.08} />
      <line x1={end} y1={0} x2={end} y2={W} />
      <line x1={L - end} y1={0} x2={L - end} y2={W} />
      {lines.map((x, i) => (
        <line key={x} x1={x} y1={0} x2={x} y2={W} strokeOpacity={i === 9 ? 1 : 0.55} />
      ))}
    </g>
  );
}

/* Basketball (FIBA): key, free-throw circle, 6.75 m three-point line */
function Basketball({ L, W }) {
  const cy = W / 2;
  const hoop = 1.575;
  const cornerY = 0.9;
  const arcX = hoop + Math.sqrt(6.75 ** 2 - (cy - cornerY) ** 2);
  return (
    <g style={line}>
      <line x1={L / 2} y1={0} x2={L / 2} y2={W} />
      <circle cx={L / 2} cy={cy} r={1.8} />
      <Mirror L={L}>
        <rect x={0} y={cy - 2.45} width={5.8} height={4.9} />
        <circle cx={5.8} cy={cy} r={1.8} />
        <path d={`M0 ${cornerY} L${arcX} ${cornerY} A6.75 6.75 0 0 1 ${arcX} ${W - cornerY} L0 ${W - cornerY}`} />
        <line x1={1.2} y1={cy - 0.9} x2={1.2} y2={cy + 0.9} />
        <circle cx={hoop} cy={cy} r={0.225} />
      </Mirror>
    </g>
  );
}

/* Tennis (doubles court): singles sidelines, service boxes, net */
function Tennis({ L, W }) {
  const cy = W / 2;
  const net = L / 2;
  return (
    <g style={line}>
      <line x1={0} y1={1.37} x2={L} y2={1.37} />
      <line x1={0} y1={W - 1.37} x2={L} y2={W - 1.37} />
      <line x1={net - 6.4} y1={1.37} x2={net - 6.4} y2={W - 1.37} />
      <line x1={net + 6.4} y1={1.37} x2={net + 6.4} y2={W - 1.37} />
      <line x1={net - 6.4} y1={cy} x2={net + 6.4} y2={cy} />
      <line x1={net} y1={-0.9} x2={net} y2={W + 0.9} strokeDasharray="3 2" />
      <Mirror L={L}>
        <line x1={0} y1={cy} x2={0.1} y2={cy} />
      </Mirror>
    </g>
  );
}

/* Ice hockey (NHL): red and blue lines, goal lines, faceoff circles */
function Hockey({ L, W }) {
  const cy = W / 2;
  const r = CORNER_RADIUS.hockey;
  const goal = 3.35;
  // Goal line ends where it meets the rounded corners
  const inset = r - Math.sqrt(r ** 2 - (r - goal) ** 2);
  return (
    <g style={line}>
      <line x1={L / 2} y1={0} x2={L / 2} y2={W} strokeWidth={2} />
      <circle cx={L / 2} cy={cy} r={4.57} />
      <Spot x={L / 2} y={cy} r={0.3} />
      <Mirror L={L}>
        <line x1={L / 2 - 7.62} y1={0} x2={L / 2 - 7.62} y2={W} strokeWidth={2} strokeOpacity={0.8} />
        <line x1={goal} y1={inset} x2={goal} y2={W - inset} />
        <path d={`M${goal} ${cy - 1.83} A1.83 1.83 0 0 1 ${goal} ${cy + 1.83}`} />
        <circle cx={goal + 6.1} cy={cy - 6.71} r={4.57} />
        <circle cx={goal + 6.1} cy={cy + 6.71} r={4.57} />
        <Spot x={goal + 6.1} y={cy - 6.71} r={0.3} />
        <Spot x={goal + 6.1} y={cy + 6.71} r={0.3} />
      </Mirror>
    </g>
  );
}

const BY_SPORT = {
  football: Football,
  futsal: Futsal,
  american: American,
  basketball: Basketball,
  tennis: Tennis,
  hockey: Hockey,
};

export default function Markings({ pitch }) {
  const Component = BY_SPORT[pitch.sport] ?? Football;
  return <Component L={pitch.length} W={pitch.width} />;
}
