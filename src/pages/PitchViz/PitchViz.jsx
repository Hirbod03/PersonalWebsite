import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import '../../App.css'
import styles from './PitchViz.module.css'
import { useTheme } from '../../common/ThemeContext.jsx'
import useTitle from '../../common/useTitle.js'
import Markings from './Markings.jsx'
import { TITLE } from './meta.js'
import { AREA_UNITS, CORNER_RADIUS, DEFAULT_IDS, LIBRARY, MAX_PITCHES, PALETTE, PRESETS, SCENARIOS } from './data.js'

/* ---------- helpers ---------- */

const area = p => p.length * p.width
const fmt = (n, d = 1) => Number(n.toFixed(d)).toLocaleString('en', { maximumFractionDigits: d })
const fmtSigned = (n, unit = '', d = 1) => (n > 0 ? '+' : n < 0 ? '−' : '±') + fmt(Math.abs(n), d) + unit
const sameSize = (a, b) => a.length === b.length && a.width === b.width

// The sizes a custom pitch can have, in metres
const isDrawable = (length, width) => length >= 5 && length <= 200 && width >= 5 && width <= 150

// Custom pitches live in the URL as  c:<name>:<length>x<width>
function decodeEntry(token) {
  if (Object.hasOwn(PRESETS, token)) return { ...PRESETS[token] }
  const m = /^c:(.+):([\d.]+)x([\d.]+)$/.exec(token)
  if (!m) return null
  const length = Number(m[2])
  const width = Number(m[3])
  // Anyone can edit a link, so check it like the form
  if (!isDrawable(length, width)) return null
  return { id: token, name: m[1], length, width, sport: 'football', custom: true }
}

function withColors(list) {
  return list.slice(0, MAX_PITCHES).map((p, i) => ({ ...p, color: PALETTE[i] }))
}

function nextColor(pitches) {
  return PALETTE.find(c => !pitches.some(p => p.color === c)) ?? PALETTE[0]
}

// "about 1.9 tennis courts": picks the biggest unit that fits at least once
function friendlyArea(m2) {
  const unit = [...AREA_UNITS].reverse().find(u => m2 / u.area >= 1)
  if (!unit) return `${fmt(m2, 0)} m²`
  const n = m2 / unit.area
  return `about ${fmt(n, n < 10 ? 1 : 0)} ${n >= 1.05 ? unit.plural : unit.name}`
}

/* ---------- small icons ---------- */

const Icon = ({ d, size = 16, fill = 'none' }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)
const ICONS = {
  back: 'M19 12H5M11 18l-6-6 6-6',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeOff: 'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2',
  x: 'M18 6 6 18M6 6l12 12',
  link: 'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1',
  check: 'M5 12l5 5L20 7',
  plus: 'M12 5v14M5 12h14',
}

/* ---------- the stage (SVG, drawn in metres) ---------- */

function Stage({ pitches, refPitch, active, anchor, showDims, showDiff, onHover, onPin }) {
  const svgRef = useRef(null)
  const [pxWidth, setPxWidth] = useState(800)
  useEffect(() => {
    const el = svgRef.current
    if (!el) return undefined
    const ro = new ResizeObserver(([entry]) => setPxWidth(entry.contentRect.width || 800))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const maxL = Math.max(...pitches.map(p => p.length))
  const maxW = Math.max(...pitches.map(p => p.width))
  const span = Math.max(maxL, maxW * 1.5)
  const pad = span * 0.075
  // Labels scale with the drawing, but never render smaller than ~11px
  const metresPerPx = (maxL + pad * 2) / pxWidth
  const fs = Math.max(span * 0.022, 11 * metresPerPx)
  const hatch = span / 75

  const pos = p => anchor === 'corner'
    ? { x: 0, y: maxW - p.width }
    : { x: (maxL - p.length) / 2, y: (maxW - p.width) / 2 }

  // Larger pitches first, so smaller ones sit on top and stay hoverable
  const ordered = [...pitches].sort((a, b) => area(b) - area(a))
  const primary = active ?? ordered[0]
  const diffOther = showDiff && active && refPitch && active.key !== refPitch.key ? refPitch : null

  // Static geometry for the difference layer. Browsers don't reliably repaint
  // masks while their contents animate, so these use plain x/y (no CSS
  // transition) and the whole layer is rebuilt whenever the pairing or the
  // anchor changes, fading in once the pitches have glided into place.
  const box = p => {
    const { x, y } = pos(p)
    return { x, y, width: p.length, height: p.width, rx: CORNER_RADIUS[p.sport] ?? 0 }
  }
  const diffKey = diffOther ? `${active.key}|${diffOther.key}|${anchor}` : ''

  const label = (p) => `${p.name}, ${fmt(p.length)} by ${fmt(p.width)} metres`

  return (
    <svg
      ref={svgRef}
      className={styles.svg}
      viewBox={`${-pad} ${-pad} ${maxL + pad * 2} ${maxW + pad * 2}`}
      role="img"
      aria-label={`Overlay of ${pitches.length} pitches to scale: ${pitches.map(label).join('; ')}`}
      onClick={() => onPin(null)}
    >
      <defs>
        <pattern id="pv-mow" patternUnits="userSpaceOnUse" width={maxL / 10} height={1}>
          <rect width={maxL / 20} height={1} className={styles.mow} />
        </pattern>
        {PALETTE.map(c => (
          <pattern key={c} id={`pv-hatch-${c.slice(1)}`} patternUnits="userSpaceOnUse" width={hatch} height={hatch} patternTransform="rotate(45)">
            <line x1={0} y1={0} x2={0} y2={hatch} stroke={c} strokeWidth={hatch * 0.45} />
          </pattern>
        ))}
        {diffOther && (
          <>
            <mask key={`a-${diffKey}`} id="pv-a-not-b" maskUnits="userSpaceOnUse" x={-pad} y={-pad} width={maxL + pad * 2} height={maxW + pad * 2}>
              <rect {...box(active)} fill="white" />
              <rect {...box(diffOther)} fill="black" />
            </mask>
            <mask key={`b-${diffKey}`} id="pv-b-not-a" maskUnits="userSpaceOnUse" x={-pad} y={-pad} width={maxL + pad * 2} height={maxW + pad * 2}>
              <rect {...box(diffOther)} fill="white" />
              <rect {...box(active)} fill="black" />
            </mask>
          </>
        )}
      </defs>

      {ordered.map(p => {
        const state = !active ? 'normal' : p.key === active.key ? 'focus' : diffOther && p.key === diffOther.key ? 'ref' : 'ghost'
        const { x, y } = pos(p)
        return (
          <g
            key={p.key}
            className={`${styles.pitch} ${styles.move} ${styles[state]}`}
            style={{ transform: `translate(${x}px, ${y}px)`, color: p.color }}
            onPointerEnter={() => onHover(p.key)}
            onPointerLeave={() => onHover(null)}
            onClick={e => { e.stopPropagation(); onPin(p.key) }}
          >
            <rect className={styles.turf} width={p.length} height={p.width} rx={CORNER_RADIUS[p.sport] ?? 0} />
            {state === 'focus' && <rect width={p.length} height={p.width} rx={CORNER_RADIUS[p.sport] ?? 0} fill="url(#pv-mow)" />}
            <g className={styles.markings}><Markings pitch={p} /></g>
            <rect className={styles.outline} width={p.length} height={p.width} rx={CORNER_RADIUS[p.sport] ?? 0} />
          </g>
        )
      })}

      {/* Where the focused pitch and the reference differ */}
      {diffOther && (
        <g key={diffKey} className={styles.diff} pointerEvents="none">
          <rect {...box(active)} fill={`url(#pv-hatch-${active.color.slice(1)})`} mask="url(#pv-a-not-b)" />
          <rect {...box(diffOther)} fill={`url(#pv-hatch-${diffOther.color.slice(1)})`} mask="url(#pv-b-not-a)" />
        </g>
      )}

      {/* Dimension lines for the focused (or largest) pitch */}
      {showDims && primary && (() => {
        const { x, y } = pos(primary)
        const off = pad * 0.42
        const tick = fs * 0.5
        return (
          <g className={styles.dims} style={{ color: primary.color }} pointerEvents="none">
            <g className={styles.move} style={{ transform: `translate(${x}px, ${y - off}px)` }}>
              <line x1={0} y1={0} x2={primary.length} y2={0} />
              <line x1={0} y1={-tick} x2={0} y2={tick} />
              <line x1={primary.length} y1={-tick} x2={primary.length} y2={tick} />
              <text x={primary.length / 2} y={-fs * 0.55} fontSize={fs} textAnchor="middle">{fmt(primary.length, 2)} m</text>
            </g>
            <g className={styles.move} style={{ transform: `translate(${x - off}px, ${y}px)` }}>
              <line x1={0} y1={0} x2={0} y2={primary.width} />
              <line x1={-tick} y1={0} x2={tick} y2={0} />
              <line x1={-tick} y1={primary.width} x2={tick} y2={primary.width} />
              <text x={-fs * 0.55} y={primary.width / 2} fontSize={fs} textAnchor="middle" transform={`rotate(-90 ${-fs * 0.55} ${primary.width / 2})`}>{fmt(primary.width, 2)} m</text>
            </g>
          </g>
        )
      })()}

      {/* Name tag on the focused pitch */}
      {active && (() => {
        const { x, y } = pos(active)
        return (
          <g className={styles.move} style={{ transform: `translate(${x}px, ${y}px)` }} pointerEvents="none">
            <text className={styles.tag} x={fs * 0.6} y={fs * 1.45} fontSize={fs * 0.95} style={{ '--pitch': active.color }}>{active.name}</text>
          </g>
        )
      })()}
    </svg>
  )
}

/* ---------- side-by-side view: same scale, one card each ---------- */

function SideBySide({ pitches, active, onHover, onPin }) {
  const maxL = Math.max(...pitches.map(p => p.length))
  const maxW = Math.max(...pitches.map(p => p.width))
  const pad = Math.max(maxL, maxW) * 0.04
  return (
    <div className={styles.multiples}>
      {pitches.map(p => (
        <button
          type="button"
          key={p.key}
          className={`${styles.multiple} ${active?.key === p.key ? styles.multipleActive : ''}`}
          style={{ '--pitch': p.color }}
          onPointerEnter={() => onHover(p.key)}
          onPointerLeave={() => onHover(null)}
          onClick={() => onPin(p.key)}
        >
          <svg viewBox={`${-pad} ${-pad} ${maxL + pad * 2} ${maxW + pad * 2}`} className={styles.svg} aria-hidden="true">
            <g className={`${styles.pitch} ${styles.focus}`} transform={`translate(${(maxL - p.length) / 2} ${(maxW - p.width) / 2})`} style={{ color: p.color }}>
              <rect className={styles.turf} width={p.length} height={p.width} rx={CORNER_RADIUS[p.sport] ?? 0} />
              <g className={styles.markings}><Markings pitch={p} /></g>
              <rect className={styles.outline} width={p.length} height={p.width} rx={CORNER_RADIUS[p.sport] ?? 0} />
            </g>
          </svg>
          <span className={styles.multipleName}>{p.name}</span>
          <span className={styles.multipleDims}>{fmt(p.length, 2)} × {fmt(p.width, 2)} m · {fmt(area(p), 0)} m²</span>
        </button>
      ))}
    </div>
  )
}

/* ---------- page ---------- */

function initialState(params) {
  const tokens = [...new Set(params.get('p')?.split(',').filter(Boolean))]
  const list = (tokens.length ? tokens : DEFAULT_IDS).map(decodeEntry).filter(Boolean)
  const pitches = withColors(list).map(p => ({ ...p, key: p.id }))
  const ref = params.get('ref')
  return {
    pitches,
    refKey: pitches.some(p => p.key === ref) ? ref : pitches[0]?.key ?? null,
    view: params.get('view') === 'side' ? 'side' : 'overlay',
    anchor: params.get('anchor') === 'corner' ? 'corner' : 'center',
  }
}

export default function PitchViz() {
  const { theme, toggleTheme } = useTheme()
  const [params, setParams] = useSearchParams()
  const [init] = useState(() => initialState(params))

  const [pitches, setPitches] = useState(init.pitches)
  const [refKey, setRefKey] = useState(init.refKey)
  const [hidden, setHidden] = useState(() => new Set())
  const [view, setView] = useState(init.view)
  const [anchor, setAnchor] = useState(init.anchor)
  const [showDims, setShowDims] = useState(true)
  const [showDiff, setShowDiff] = useState(true)
  const [hoverKey, setHoverKey] = useState(null)
  const [pinKey, setPinKey] = useState(null)
  const [query, setQuery] = useState('')
  const [form, setForm] = useState({ name: '', length: '', width: '' })
  const [formError, setFormError] = useState('')
  const [copied, setCopied] = useState(false)

  useTitle(TITLE)

  // Keep the URL in step so any comparison can be shared
  useEffect(() => {
    const next = new URLSearchParams()
    if (pitches.length) next.set('p', pitches.map(p => p.key).join(','))
    if (refKey && refKey !== pitches[0]?.key) next.set('ref', refKey)
    if (view === 'side') next.set('view', 'side')
    if (anchor === 'corner') next.set('anchor', 'corner')
    setParams(next, { replace: true })
  }, [pitches, refKey, view, anchor, setParams])

  const visible = pitches.filter(p => !hidden.has(p.key))
  const refPitch = visible.find(p => p.key === refKey) ?? visible[0] ?? null
  const activeKey = pinKey ?? hoverKey
  const active = visible.find(p => p.key === activeKey) ?? null

  /* ----- mutations ----- */

  const addPitch = useCallback(p => {
    setPitches(prev => {
      if (prev.length >= MAX_PITCHES || prev.some(x => x.key === p.id)) return prev
      return [...prev, { ...p, key: p.id, color: nextColor(prev) }]
    })
    setRefKey(r => r ?? p.id)
  }, [])

  const removePitch = key => {
    const next = pitches.filter(p => p.key !== key)
    setPitches(next)
    if (refKey === key) setRefKey(next[0]?.key ?? null)
    setHidden(prev => { const s = new Set(prev); s.delete(key); return s })
    setPinKey(k => (k === key ? null : k))
    setHoverKey(k => (k === key ? null : k))
  }

  const togglePreset = p => (pitches.some(x => x.key === p.id) ? removePitch(p.id) : addPitch(p))

  const toggleHidden = key => setHidden(prev => {
    const s = new Set(prev)
    s.has(key) ? s.delete(key) : s.add(key)
    return s
  })

  const loadScenario = ids => {
    const next = withColors(ids.map(id => ({ ...PRESETS[id], key: id })))
    setPitches(next)
    setRefKey(next[0]?.key ?? null)
    setHidden(new Set())
    setPinKey(null)
  }

  const pin = key => setPinKey(k => (key && k !== key ? key : null))

  const submitCustom = e => {
    e.preventDefault()
    const name = form.name.trim().replace(/[,:]/g, ' ')
    const length = Number(form.length)
    const width = Number(form.width)
    if (!name) return setFormError('Give it a name.')
    if (!isDrawable(length, width)) return setFormError('Use a length of 5–200 m and a width of 5–150 m.')
    if (width > length) return setFormError('Width is the shorter side. Try swapping them.')
    if (pitches.length >= MAX_PITCHES) return setFormError(`That's the maximum of ${MAX_PITCHES} pitches. Remove one first.`)
    const id = `c:${name}:${length}x${width}`
    if (pitches.some(p => p.key === id)) return setFormError('That pitch is already on the board.')
    addPitch({ id, name, length, width, sport: 'football', custom: true })
    setForm({ name: '', length: '', width: '' })
    setFormError('')
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch { /* clipboard blocked */ }
  }

  /* ----- derived stats ----- */

  const insight = useMemo(() => {
    if (visible.length < 2) return null
    const byArea = [...visible].sort((a, b) => area(b) - area(a))
    const big = byArea[0]
    const small = byArea[byArea.length - 1]
    const diff = area(big) - area(small)
    if (diff === 0) return { text: `All ${visible.length} pitches are exactly the same size, ${fmt(big.length, 2)} × ${fmt(big.width, 2)} m. Try the side-by-side view.` }
    return {
      big, small,
      pct: (diff / area(small)) * 100,
      extra: friendlyArea(diff),
      ratio: area(big) / area(small),
    }

  }, [visible])

  const library = LIBRARY.map(g => ({
    ...g,
    items: g.items.filter(p => p.name.toLowerCase().includes(query.trim().toLowerCase())),
  })).filter(g => g.items.length)

  const full = pitches.length >= MAX_PITCHES

  return (
    <div className={styles.page}>
      <header>
        <div className={styles.topbar}>
          <Link to="/" className={styles.back}><Icon d={ICONS.back} /> hirbod.site</Link>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            <Icon d={theme === 'light' ? ICONS.moon : ICONS.sun} size={18} />
          </button>
        </div>

        <div className={styles.intro}>
          <span className={styles.eyebrow}>Pitch size comparison · to scale</span>
          <h1 className={styles.title}>PitchViz</h1>
          <p className={styles.lede}>
            If you ever wondered what the difference in size between football pitches actually looks like, you are in the right place!
          </p>
          <div className={styles.scenarios} role="group" aria-label="Example comparisons">
            {SCENARIOS.map(s => (
              <button key={s.label} type="button" className={styles.scenario} onClick={() => loadScenario(s.ids)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className={styles.layout}>
        <main className={styles.main}>
          <div className={styles.toolbar}>
            <div className={styles.segmented} role="group" aria-label="View">
              <button type="button" aria-pressed={view === 'overlay'} onClick={() => setView('overlay')}>Overlay</button>
              <button type="button" aria-pressed={view === 'side'} onClick={() => setView('side')}>Side by side</button>
            </div>
            {view === 'overlay' && (
              <>
                <div className={styles.segmented} role="group" aria-label="Line pitches up by">
                  <button type="button" aria-pressed={anchor === 'center'} onClick={() => setAnchor('center')}>Centre</button>
                  <button type="button" aria-pressed={anchor === 'corner'} onClick={() => setAnchor('corner')}>Corner</button>
                </div>
                <label className={styles.switch}>
                  <input type="checkbox" checked={showDims} onChange={e => setShowDims(e.target.checked)} />
                  <span />Measurements
                </label>
                <label className={styles.switch}>
                  <input type="checkbox" checked={showDiff} onChange={e => setShowDiff(e.target.checked)} />
                  <span />Differences
                </label>
              </>
            )}
            <button type="button" className={styles.linkBtn} onClick={copyLink}>
              <Icon d={copied ? ICONS.check : ICONS.link} size={15} />
              {copied ? 'Copied' : 'Copy link'}
            </button>
          </div>

          <div className={styles.stage}>
            {visible.length === 0 ? (
              <div className={styles.empty}>
                <p>Nothing on the board yet.</p>
                <p className={styles.muted}>Pick a pitch from the list, or try one of the comparisons above.</p>
              </div>
            ) : view === 'overlay' ? (
              <>
                <Stage
                  pitches={visible}
                  refPitch={refPitch}
                  active={active}
                  anchor={anchor}
                  showDims={showDims}
                  showDiff={showDiff}
                  onHover={setHoverKey}
                  onPin={pin}
                />
                <p className={styles.hint}>
                  {active
                    ? (pinKey ? 'Pinned. Click the background to release.' : 'Click to pin this pitch.')
                    : 'Hover or tap a pitch to focus it'}
                </p>
              </>
            ) : (
              <SideBySide pitches={visible} active={active} onHover={setHoverKey} onPin={pin} />
            )}
          </div>

          {insight && (
            <p className={styles.insight} aria-live="polite">
              {insight.text ?? (
                <>
                  <b className={styles.pitchName} style={{ '--pitch': insight.big.color }}>{insight.big.name}</b>{' '}
                  {insight.ratio >= 2
                    ? <>has <b>{fmt(insight.ratio)}× the area</b> of</>
                    : <>is <b>{fmt(insight.pct)}% bigger</b> than</>}{' '}
                  <b className={styles.pitchName} style={{ '--pitch': insight.small.color }}>{insight.small.name}</b>:{' '}
                  {insight.extra} of extra space.
                </>
              )}
            </p>
          )}

          {visible.length > 0 && (
            // Scrolls sideways on phones, so it has to be reachable from the keyboard
            <div className={styles.tableWrap} role="region" aria-label="Pitch sizes" tabIndex={0}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">Pitch</th>
                    <th scope="col">Size</th>
                    <th scope="col">Area</th>
                    <th scope="col">vs {refPitch?.name ?? 'reference'}</th>
                  </tr>
                </thead>
                <tbody>
                  {[...visible].sort((a, b) => area(b) - area(a)).map(p => {
                    const isRef = p.key === refPitch?.key
                    const dA = area(p) - area(refPitch)
                    return (
                      <tr
                        key={p.key}
                        className={`${styles.clickable} ${active?.key === p.key ? styles.rowActive : ''}`}
                        onClick={() => pin(p.key)}
                        onPointerEnter={() => setHoverKey(p.key)}
                        onPointerLeave={() => setHoverKey(null)}
                      >
                        <th scope="row">
                          <span className={styles.swatch} style={{ background: p.color }} />
                          {p.name}
                        </th>
                        <td>{fmt(p.length, 2)} × {fmt(p.width, 2)} m</td>
                        <td>{fmt(area(p), 0)} m²</td>
                        <td className={styles.delta}>
                          {isRef ? <span className={styles.refBadge}>Reference</span>
                            : sameSize(p, refPitch) ? <span className={styles.muted}>Same size</span>
                            : (
                              <>
                                <span className={dA >= 0 ? styles.up : styles.down}>{fmtSigned((dA / area(refPitch)) * 100, '%')}</span>
                                <span className={styles.muted}>
                                  {' '}{fmtSigned(p.length - refPitch.length, ' m', 2)} long, {fmtSigned(p.width - refPitch.width, ' m', 2)} wide
                                </span>
                              </>
                            )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </main>

        <aside className={styles.side}>
          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <h2>On the board</h2>
              <span className={styles.count}>{pitches.length}/{MAX_PITCHES}</span>
            </div>
            {pitches.length === 0 && <p className={styles.muted}>Nothing selected.</p>}
            <ul className={styles.selected}>
              {pitches.map(p => {
                const isHidden = hidden.has(p.key)
                const isRef = p.key === refPitch?.key
                return (
                  <li
                    key={p.key}
                    className={`${styles.clickable} ${active?.key === p.key ? styles.rowActive : ''} ${isHidden ? styles.isHidden : ''}`}
                    onClick={e => { if (!e.target.closest('button')) pin(p.key) }}
                    onPointerEnter={() => setHoverKey(p.key)}
                    onPointerLeave={() => setHoverKey(null)}
                  >
                    <span className={styles.swatch} style={{ background: p.color }} />
                    {/* A button, so that a pitch can be pinned without a mouse */}
                    <button type="button" className={styles.selName} onClick={() => pin(p.key)} aria-pressed={pinKey === p.key} disabled={isHidden}>
                      {p.name}
                      <small>{fmt(p.length, 2)} × {fmt(p.width, 2)} m</small>
                    </button>
                    <button type="button" className={`${styles.mini} ${isRef ? styles.miniOn : ''}`} onClick={() => setRefKey(p.key)} aria-label={`Compare everything against ${p.name}`} aria-pressed={isRef} title="Set as reference">
                      <Icon d={ICONS.star} size={14} fill={isRef ? 'currentColor' : 'none'} />
                    </button>
                    <button type="button" className={styles.mini} onClick={() => toggleHidden(p.key)} aria-label={isHidden ? `Show ${p.name}` : `Hide ${p.name}`} title={isHidden ? 'Show' : 'Hide'}>
                      <Icon d={isHidden ? ICONS.eyeOff : ICONS.eye} size={14} />
                    </button>
                    <button type="button" className={styles.mini} onClick={() => removePitch(p.key)} aria-label={`Remove ${p.name}`} title="Remove">
                      <Icon d={ICONS.x} size={14} />
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <h2>Add pitches</h2>
            </div>
            <input
              type="search"
              className={styles.search}
              placeholder="Search stadiums, sports…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              aria-label="Search pitches"
            />
            {library.map(group => (
              <div key={group.label} className={styles.group}>
                <h3>{group.label}</h3>
                <div className={styles.chips}>
                  {group.items.map(p => {
                    const on = pitches.find(x => x.key === p.id)
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`${styles.chip} ${on ? styles.chipOn : ''}`}
                        style={on ? { '--pitch': on.color } : undefined}
                        onClick={() => togglePreset(p)}
                        disabled={!on && full}
                        aria-pressed={Boolean(on)}
                        title={`${fmt(p.length, 2)} × ${fmt(p.width, 2)} m${p.note ? ` · ${p.note}` : ''}`}
                      >
                        {on && <span className={styles.chipDot} />}
                        {p.name}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
            {library.length === 0 && <p className={styles.muted}>No matches. Add it as a custom pitch below.</p>}
          </div>

          <form className={styles.panel} onSubmit={submitCustom} noValidate>
            <div className={styles.panelHead}>
              <h2>Custom pitch</h2>
            </div>
            <label className={styles.field}>
              <span>Name</span>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="My local park" maxLength={40} />
            </label>
            <div className={styles.fieldRow}>
              <label className={styles.field}>
                <span>Length (m)</span>
                <input type="number" inputMode="decimal" step="0.1" value={form.length} onChange={e => setForm(f => ({ ...f, length: e.target.value }))} placeholder="100" />
              </label>
              <label className={styles.field}>
                <span>Width (m)</span>
                <input type="number" inputMode="decimal" step="0.1" value={form.width} onChange={e => setForm(f => ({ ...f, width: e.target.value }))} placeholder="64" />
              </label>
            </div>
            {formError && <p className={styles.error} role="alert">{formError}</p>}
            <button type="submit" className={`btn btnPrimary ${styles.addBtn}`} disabled={full}>
              <Icon d={ICONS.plus} size={16} /> Add pitch
            </button>
          </form>
        </aside>
      </div>

      <footer className={styles.footer}>
        Stadium sizes are as commonly reported; clubs can change them within the Laws of the Game. Limits from IFAB Law 1.
      </footer>
    </div>
  )
}
