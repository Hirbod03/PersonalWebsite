// The banner on a pull request's comment: the pigeon from the contact section with the result.
// The weather over Toronto follows the tests. The drawing comes from src/sections/Contact/Pigeon.jsx.
import { isFailed } from './dashboard.js'

// Each run gets the next line for its result
const LINES = {
  passed: [
    'Coo. (That one meant “ship it”.)',
    'Clean sheet. I was in goal today. 🧤',
    'I pecked at everything and nothing fell off.',
    'All good. I accept payment in bread. 🍞',
  ],
  flaky: [
    'It passed, but I saw that wobble. 👀',
    'Coo? (That one meant “are you sure about that test?”)',
  ],
  failed: [
    'Coo. (That one meant “not yet”.)',
    'I have some notes. 📝',
    'VAR has had a look. No goal. 📺',
    'My feathers are ruffled. 🪶',
  ],
}
export const NO_REPORT = { mood: 'lost', line: 'I looked everywhere. There is no report.' }

export function pigeonFor(run) {
  const flaky = run.tests.some(t => t.retries && !isFailed(t))
  const mood = run.status === 'passed' && flaky ? 'flaky' : run.status
  return { mood, line: LINES[mood][run.number % LINES[mood].length] }
}

const THEMES = {
  light: {
    sky: ['#cfe6ef', '#f7ead2'], rainySky: ['#aebcc6', '#d9dcda'], city: '#a9bdc2', window: '#dbe7e6', cloud: '#f4f6f7', rainCloud: '#8494a0',
    rain: '#5f7f98', bubble: '#fff', outline: '#e2e0d7', text: '#17171b', border: '#e2e0d7', ledge: '#eeede6',
  },
  dark: {
    sky: ['#0d1526', '#24304a'], rainySky: ['#0f141d', '#222a36'], city: '#111827', window: '#f2c465', cloud: '#3d4a63', rainCloud: '#333d4e',
    rain: '#7f9cc0', bubble: '#2a3346', outline: '#46536d', text: '#ececee', border: '#262a30', ledge: '#1b1e22',
  },
}

const SATCHEL = {
  passed: { fill: '#0a8f4e', mark: 'M105 143 l6 6 l11 -12' },
  flaky: { fill: '#c98a00', mark: 'M104 145 q4.5 -7 9 -1.5 t9 -1.5' },
  failed: { fill: '#d93a3a', mark: 'M107 137 l12 12 M119 137 l-12 12' },
  lost: { fill: '#7a828e', mark: 'M107 143 h12' },
}

const BUILDINGS = [
  [0, 104, 40], [36, 80, 32], [66, 124, 40], [214, 116, 34], [246, 74, 30], [276, 108, 40], [330, 130, 36], [362, 92, 34],
  [394, 118, 44], [452, 84, 30], [480, 112, 42], [536, 126, 34], [568, 90, 36], [602, 120, 44], [664, 100, 34], [752, 96, 48],
]
const WINDOWS = [
  [10, 118], [22, 140], [44, 94], [54, 116], [76, 138], [254, 88], [262, 112], [288, 122], [372, 106], [382, 132], [404, 132],
  [460, 98], [490, 126], [578, 104], [590, 130], [614, 134], [672, 114], [684, 138], [764, 110], [780, 132], [766, 154],
]
const CONFETTI = ['#0a8f4e', '#ffc95c', '#8a63d2', '#e2737f', '#3aa0d8']

const escape = text => text.replace(/[&<>]/g, c => `&#${c.charCodeAt(0)};`)
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')

function wrap(text, width) {
  const lines = ['']
  for (const word of text.split(' ')) {
    const longer = `${lines.at(-1)} ${word}`.trim()
    if (longer.length > width) lines.push(word)
    else lines[lines.length - 1] = longer
  }
  return lines
}

// As few lines as fit, with their lengths evened out
function balance(text) {
  let lines = wrap(text, 25)
  for (let width = 24; width > 0; width--) {
    const narrower = wrap(text, width)
    if (narrower.length > lines.length || narrower.some(l => l.length > width)) break
    lines = narrower
  }
  return lines
}

const cloud = (x, y, scale, fill) =>
  `<path class="cloud" fill="${fill}" d="M${x} ${y} h${90 * scale} a${17 * scale} ${17 * scale} 0 0 0 -${6 * scale} -${33 * scale} a${27 * scale} ${27 * scale} 0 0 0 -${50 * scale} -${9 * scale} a${20 * scale} ${20 * scale} 0 0 0 -${34 * scale} ${10 * scale} a${16 * scale} ${16 * scale} 0 0 0 0 ${32 * scale} z"/>`

function weather(mood, theme, colors) {
  const clear = theme === 'dark'
    ? `<path fill="#f4edd2" d="M774 18 A24 24 0 1 1 747 50 A21 21 0 0 0 774 18 Z"/>
  <g fill="#fff" opacity=".7"><circle cx="44" cy="28" r="2"/><circle cx="262" cy="20" r="1.5"/><circle cx="286" cy="58" r="2"/><circle cx="640" cy="16" r="1.5"/><circle cx="700" cy="40" r="2"/></g>`
    : '<circle cx="766" cy="38" r="24" fill="#ffc95c"/>'
  if (mood === 'passed') {
    return clear + repeat(26, i =>
      `<rect class="confetti" x="${(i * 137) % 800}" y="${(i * 53) % 190}" width="7" height="11" rx="1.5" fill="${CONFETTI[i % CONFETTI.length]}" style="animation-delay:-${(i * 0.37) % 5}s"/>`)
  }
  if (mood === 'flaky') return clear + cloud(690, 72, 0.9, colors.cloud) + cloud(24, 58, 0.8, colors.cloud)
  const clouds = cloud(676, 60, 1.1, colors.rainCloud) + cloud(14, 54, 1, colors.rainCloud) + cloud(214, 44, 0.8, colors.rainCloud)
  if (mood === 'lost') return clouds
  return clouds + `<g stroke="${colors.rain}" stroke-width="2.5" stroke-linecap="round" opacity=".7">${repeat(34, i =>
    `<path class="rain" d="M${(i * 97) % 800} ${(i * 41) % 200} l-4 13" style="animation-delay:-${(i * 0.13) % 1}s"/>`)}</g>`
}

export function renderPigeon({ mood, line }, theme) {
  const colors = THEMES[theme]
  const [top, low] = mood === 'failed' || mood === 'lost' ? colors.rainySky : colors.sky
  const satchel = SATCHEL[mood]
  const text = balance(line)
  const bubble = { width: Math.max(...text.map(l => l.length)) * 14.5 + 52, height: text.length * 34 + 34 }
  const y = 108 - bubble.height / 2

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 240" role="img" aria-label="${escape(line)}">
<style>
  .confetti { animation: fall 5s linear infinite; }
  .rain { animation: rain 1s linear infinite; }
  .cloud { animation: drift 9s ease-in-out infinite alternate; }
  .eye { transform-origin: 168px 41px; animation: blink 4.6s infinite; }
  .head { transform-origin: 140px 110px; animation: ${mood === 'passed' ? 'bob 1.2s' : 'look 6s'} ease-in-out infinite; }
  @keyframes fall { from { transform: translateY(-60px); opacity: 0; } 15%, 80% { opacity: 1; } to { transform: translateY(70px) rotate(20deg); opacity: 0; } }
  @keyframes rain { from { transform: translate(8px, -26px); opacity: 0; } 30%, 70% { opacity: 1; } to { transform: translate(-8px, 26px); opacity: 0; } }
  @keyframes drift { to { transform: translateX(16px); } }
  @keyframes blink { 0%, 95%, 100% { transform: none; } 97.5% { transform: scaleY(.1); } }
  @keyframes bob { 0%, 100% { transform: none; } 50% { transform: translate(4px, 3px) rotate(5deg); } }
  @keyframes look { 0%, 55%, 100% { transform: rotate(7deg); } 65%, 90% { transform: rotate(-4deg); } }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<defs>
  <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${top}"/><stop offset=".75" stop-color="${low}"/></linearGradient>
  <clipPath id="frame"><rect width="800" height="240" rx="16"/></clipPath>
</defs>
<g clip-path="url(#frame)">
  <rect width="800" height="240" fill="url(#sky)"/>
  <g fill="${colors.city}">
    ${BUILDINGS.map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${240 - y}"/>`).join('')}
    <path transform="translate(603 -66) scale(.62)" d="M185 560 L190 262 H198 L203 560 Z M192.5 158 H195.5 V222 H192.5 Z M191 214 H197 V264 H191 Z M176 262 Q178 248 194 248 Q210 248 212 262 L204 272 H184 Z"/>
  </g>
  <g fill="${colors.window}">${WINDOWS.map(([x, y]) => `<rect x="${x}" y="${y}" width="5" height="8"/>`).join('')}</g>
  ${weather(mood, theme, colors)}
  <rect y="212" width="800" height="28" fill="${colors.ledge}"/>
  <rect y="212" width="800" height="6" fill="${colors.border}"/>
  <g transform="translate(56 25)">
    <path d="M104 160 V188 M104 188 H118 M104 188 L95 191 M128 160 V188 M128 188 H142 M128 188 L119 191" fill="none" stroke="#e2737f" stroke-width="5" stroke-linecap="round"/>
    <path fill="#5d6878" d="M56 124 L8 148 L14 164 L68 154 Z"/>
    <path fill="#a7b0bd" d="M44 134 C60 94 108 84 140 84 C170 84 184 104 178 128 C170 160 132 174 104 170 C76 168 54 154 44 134 Z"/>
    <g class="head">
      <path fill="#3f8f78" d="M124 100 C138 86 142 68 143 48 L183 50 C183 76 190 102 177 130 C160 136 132 122 124 100 Z"/>
      <path fill="#8a63d2" d="M134 92 C146 100 166 102 184 94 L183 106 C166 114 142 110 128 100 Z"/>
      <circle fill="#5d6878" cx="163" cy="46" r="21"/>
      <path fill="#3a3f49" d="M181 40 L202 50 L181 55 Z"/>
      <ellipse fill="#f3f1ea" cx="184" cy="41" rx="5" ry="4"/>
      <g class="eye"><circle cx="168" cy="41" r="6.5" fill="#f0882e"/><circle cx="169" cy="41" r="3.2" fill="#17171b"/></g>
      <g transform="${mood === 'passed' ? '' : 'translate(-4 -17) rotate(-8 163 46)'}">
        <path d="M143 40 L160 41" stroke="#7a4b2a" stroke-width="6"/>
        <circle cx="168" cy="41" r="10.5" fill="#bfe8ff" fill-opacity=".45" stroke="#7a4b2a" stroke-width="4"/>
        <path d="M163 37 L167 34" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
      </g>
    </g>
    <path fill="#c6ccd6" d="M66 122 C84 98 120 98 138 112 C132 142 96 156 36 152 C50 145 58 136 66 122 Z"/>
    <path fill="none" stroke="#5d6878" stroke-width="7" d="M78 116 Q88 132 76 149 M94 107 Q106 126 94 148"/>
    <path d="M148 90 L112 136" stroke="#7a4b2a" stroke-width="4"/>
    <rect x="94" y="130" width="38" height="27" rx="5" fill="${satchel.fill}"/>
    <path d="${satchel.mark}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <g transform="translate(296 ${y})">
    <rect width="${bubble.width}" height="${bubble.height}" rx="18" fill="${colors.bubble}" stroke="${colors.outline}" stroke-width="2"/>
    <path d="M1 ${bubble.height / 2 - 26} L-20 ${bubble.height / 2 - 24} L1 ${bubble.height / 2 - 4}" fill="${colors.bubble}" stroke="${colors.outline}" stroke-width="2" stroke-linejoin="round"/>
    <text fill="${colors.text}" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" font-size="27" font-weight="600">${text.map((l, i) => `<tspan x="26" y="${46 + i * 34}">${escape(l)}</tspan>`).join('')}</text>
  </g>
</g>
</svg>
`
}
