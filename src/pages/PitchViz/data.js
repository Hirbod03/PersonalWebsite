// All dimensions in metres: length (touchline / long side) × width (goal line / short side).

// Laws of the Game, Law 1 (IFAB): general and international limits
const LAWS = [
  { id: 'laws-max', name: 'Largest legal pitch', length: 120, width: 90, note: 'Law 1 maximum' },
  { id: 'laws-intl-max', name: 'Largest international', length: 110, width: 75, note: 'Law 1, international matches' },
  { id: 'fifa', name: 'FIFA recommended', length: 105, width: 68, note: 'Standard for top-level stadiums' },
  { id: 'laws-intl-min', name: 'Smallest international', length: 100, width: 64, note: 'Law 1, international matches' },
  { id: 'laws-min', name: 'Smallest legal pitch', length: 90, width: 45, note: 'Law 1 minimum' },
];

// Commonly reported stadium pitch sizes (clubs can adjust within the Laws)
const STADIUMS = [
  { id: 'wembley', name: 'Wembley Stadium', length: 105, width: 68 },
  { id: 'old-trafford', name: 'Old Trafford', length: 105, width: 68 },
  { id: 'anfield', name: 'Anfield', length: 101, width: 68 },
  { id: 'stamford-bridge', name: 'Stamford Bridge', length: 103, width: 67 },
  { id: 'emirates', name: 'Emirates Stadium', length: 105, width: 68 },
  { id: 'etihad', name: 'Etihad Stadium', length: 105, width: 68 },
  { id: 'tottenham', name: 'Tottenham Hotspur Stadium', length: 105, width: 68 },
  { id: 'goodison', name: 'Goodison Park', length: 100.48, width: 68 },
  { id: 'craven-cottage', name: 'Craven Cottage', length: 100, width: 65 },
  { id: 'bramall-lane', name: 'Bramall Lane', length: 102, width: 66 },
  { id: 'villa-park', name: 'Villa Park', length: 105, width: 68 },
  { id: 'st-james', name: "St. James' Park", length: 105, width: 68 },
  { id: 'camp-nou', name: 'Camp Nou', length: 105, width: 68 },
  { id: 'bernabeu', name: 'Santiago Bernabéu', length: 105, width: 68 },
  { id: 'san-siro', name: 'San Siro', length: 105, width: 68 },
  { id: 'allianz', name: 'Allianz Arena', length: 105, width: 68 },
  { id: 'juventus', name: 'Juventus Stadium', length: 105, width: 68 },
  { id: 'parc-des-princes', name: 'Parc des Princes', length: 105, width: 68 },
  { id: 'borussia-park', name: 'Borussia-Park', length: 105, width: 68 },
];

// Other playing surfaces, drawn with their own markings
const OTHER_SPORTS = [
  { id: 'nfl', name: 'American football field', length: 109.73, width: 48.77, sport: 'american', note: '120 × 53⅓ yd incl. end zones' },
  { id: 'nhl', name: 'Ice hockey rink (NHL)', length: 60.96, width: 25.91, sport: 'hockey', note: '200 × 85 ft' },
  { id: 'futsal', name: 'Futsal court', length: 40, width: 20, sport: 'futsal', note: 'FIFA international' },
  { id: 'basketball', name: 'Basketball court (FIBA)', length: 28, width: 15, sport: 'basketball' },
  { id: 'tennis', name: 'Tennis court (doubles)', length: 23.77, width: 10.97, sport: 'tennis' },
];

export const LIBRARY = [
  { label: 'Laws of the Game', items: LAWS },
  { label: 'Stadiums', items: STADIUMS },
  { label: 'Other sports', items: OTHER_SPORTS },
];

export const PRESETS = Object.fromEntries(
  [...LAWS, ...STADIUMS, ...OTHER_SPORTS].map(p => [p.id, { sport: 'football', ...p }])
);

export const SCENARIOS = [
  { label: 'Premier League grounds', ids: ['old-trafford', 'stamford-bridge', 'anfield', 'craven-cottage'] },
  { label: 'Biggest vs smallest legal', ids: ['laws-max', 'fifa', 'laws-min'] },
  { label: 'International range', ids: ['laws-intl-max', 'fifa', 'laws-intl-min'] },
  { label: 'Football vs other sports', ids: ['fifa', 'nfl', 'nhl', 'basketball', 'tennis'] },
];

// Rounded corners (metres) for surfaces that have them
export const CORNER_RADIUS = { hockey: 8.53 };

export const DEFAULT_IDS = SCENARIOS[0].ids;

// Distinct in both light and dark themes
export const PALETTE = ['#16a34a', '#2563eb', '#ea580c', '#db2777', '#7c3aed', '#0891b2', '#ca8a04', '#dc2626'];
export const MAX_PITCHES = PALETTE.length;

// Friendly units for "how much bigger" (areas in m²)
export const AREA_UNITS = [
  { name: 'tennis court', plural: 'tennis courts', area: 23.77 * 10.97 },
  { name: 'basketball court', plural: 'basketball courts', area: 28 * 15 },
  { name: 'penalty area', plural: 'penalty areas', area: 16.5 * 40.32 },
  { name: 'futsal court', plural: 'futsal courts', area: 40 * 20 },
];
