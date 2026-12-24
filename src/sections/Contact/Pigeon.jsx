import styles from './Pigeon.module.css';

// Toronto-ish rooftops as [x, y, width]; each one runs down to the bottom edge
const BUILDINGS = [
  [0, 350, 58], [50, 300, 46], [104, 372, 52], [226, 330, 48],
  [268, 262, 44], [318, 348, 40], [352, 286, 56], [414, 336, 66],
];
const WINDOWS = [
  [12, 372], [30, 396], [62, 322], [78, 350], [62, 378], [118, 394],
  [238, 352], [254, 380], [280, 284], [296, 312], [280, 340], [328, 370],
  [366, 308], [386, 336], [366, 364], [430, 358], [452, 386],
];

const Skyline = () => (
  <svg className={styles.skyline} viewBox="0 0 480 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle className={styles.sun} cx="392" cy="196" r="34" />
    <path className={styles.moon} d="M398 162 A34 34 0 1 1 360 208 A30 30 0 0 0 398 162 Z" />
    <g className={styles.stars}>
      <circle cx="60" cy="190" r="2" /><circle cx="122" cy="236" r="1.5" />
      <circle cx="236" cy="176" r="2" /><circle cx="308" cy="222" r="1.5" />
      <circle cx="446" cy="250" r="2" />
    </g>
    <g className={styles.buildings}>
      {BUILDINGS.map(([x, y, w]) => <rect key={x} x={x} y={y} width={w} height={560 - y} />)}
      {/* CN Tower */}
      <path d="M185 560 L190 262 H198 L203 560 Z M192.5 158 H195.5 V222 H192.5 Z M191 214 H197 V264 H191 Z" />
      <path d="M176 262 Q178 248 194 248 Q210 248 212 262 L204 272 H184 Z" />
    </g>
    <g className={styles.windows}>
      {WINDOWS.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="7" height="10" />)}
    </g>
  </svg>
);

const Bird = ({ goggles }) => (
  <svg className={styles.bird} viewBox="0 0 220 200" aria-hidden="true">
    <g className={styles.legs}>
      <path d="M104 160 V188 M104 188 H118 M104 188 L95 191 M128 160 V188 M128 188 H142 M128 188 L119 191" />
    </g>
    <g className={styles.torso}>
      <path className={styles.dark} d="M56 124 L8 148 L14 164 L68 154 Z" />
      <path className={styles.feathers} d="M44 134 C60 94 108 84 140 84 C170 84 184 104 178 128 C170 160 132 174 104 170 C76 168 54 154 44 134 Z" />
      <g className={styles.head}>
        <path className={styles.neck} d="M124 100 C138 86 142 68 143 48 L183 50 C183 76 190 102 177 130 C160 136 132 122 124 100 Z" />
        <path className={styles.sheen} d="M134 92 C146 100 166 102 184 94 L183 106 C166 114 142 110 128 100 Z" />
        <circle className={styles.dark} cx="163" cy="46" r="21" />
        <path className={styles.beak} d="M181 40 L202 50 L181 55 Z" />
        <ellipse className={styles.cere} cx="184" cy="41" rx="5" ry="4" />
        <g className={styles.eye}>
          <circle cx="168" cy="41" r="6.5" fill="#f0882e" />
          <circle cx="169" cy="41" r="3.2" fill="#17171b" />
        </g>
        <g className={`${styles.goggles} ${goggles ? styles.gogglesOn : ''}`}>
          <path d="M143 40 L160 41" stroke="#7a4b2a" strokeWidth="6" />
          <circle cx="168" cy="41" r="10.5" fill="#bfe8ff" fillOpacity="0.45" stroke="#7a4b2a" strokeWidth="4" />
          <path d="M163 37 L167 34" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </g>
      </g>
      <g className={styles.wingFolded}>
        <path className={styles.wing} d="M66 122 C84 98 120 98 138 112 C132 142 96 156 36 152 C50 145 58 136 66 122 Z" />
        <path className={styles.bars} d="M78 116 Q88 132 76 149 M94 107 Q106 126 94 148" />
      </g>
      <path className={`${styles.wing} ${styles.wingOpen}`} d="M88 112 C82 66 58 32 26 8 C76 14 128 54 142 108 C126 124 102 124 88 112 Z" />
      <g className={styles.satchel}>
        <path d="M148 90 L112 136" stroke="#7a4b2a" strokeWidth="4" />
        <rect x="94" y="130" width="38" height="27" rx="5" />
        <path d="M105 143 l6 6 l11 -12" className={styles.check} />
      </g>
    </g>
  </svg>
);

/**
 * Flaky the carrier pigeon on a Toronto window ledge.
 * phase: idle | flying | delivered | returned
 */
function Pigeon({ sceneRef, phase, line, ready, peck, load, onPet }) {
  return (
    <div ref={sceneRef} className={`${styles.scene} ${styles[phase]}`}>
      <Skyline />
      <p className={styles.bubble} aria-hidden="true">{line}</p>
      <svg className={styles.speck} viewBox="0 0 24 12" aria-hidden="true">
        <path d="M1 3 Q7 1 12 9 Q17 1 23 3" />
      </svg>
      <button
        type="button"
        className={`${styles.perch} ${peck ? styles.peck : ''}`}
        style={{ '--squash': 1 - load * 0.14 }}
        onClick={onPet}
        disabled={phase === 'flying'}
        aria-label="Pet Flaky the pigeon"
      >
        <Bird goggles={ready || phase === 'flying'} />
      </button>
      <div className={styles.ledge} aria-hidden="true" />
    </div>
  );
}

export default Pigeon;
