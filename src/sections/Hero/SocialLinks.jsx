import { useEffect, useState } from 'react'
import styles from './SocialLinks.module.css'

const LinkedInIcon = () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
)

const GitHubIcon = () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
        <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
)

// LinkedIn: a small network of connections with Hirbod in the middle
const HUB = [102, 30]
const NODES = [[8, 14, 4], [30, 48, 6], [52, 16, 5], [150, 12, 6], [168, 46, 4], [196, 24, 5]]
const LINKS = [[HUB, NODES[1]], [HUB, NODES[2]], [HUB, NODES[3]], [HUB, NODES[4]], [NODES[2], NODES[0]], [NODES[1], NODES[0]], [NODES[3], NODES[5]], [NODES[4], NODES[5]]]

const Network = () => (
    <div className={styles.network} aria-hidden="true">
        <svg viewBox="0 0 204 60">
            {LINKS.map(([from, to], i) => (
                <line key={i} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} pathLength="1" />
            ))}
            {NODES.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}
        </svg>
        <img src="/assets/hero.webp" alt="" width="800" height="800" decoding="async" />
    </div>
)

// GitHub: a contribution graph that spells the name. Each letter is 3 columns by 5 rows.
const LETTERS = [
    ['x.x', 'x.x', 'xxx', 'x.x', 'x.x'], // H
    ['xxx', '.x.', '.x.', '.x.', 'xxx'], // I
    ['xx.', 'x.x', 'xx.', 'x.x', 'x.x'], // R
    ['xx.', 'x.x', 'xx.', 'x.x', 'xx.'], // B
    ['xxx', 'x.x', 'x.x', 'x.x', 'xxx'], // O
    ['xx.', 'x.x', 'x.x', 'x.x', 'xx.'], // D
]
const COLUMNS = LETTERS.length * 4 - 1
const PITCH = 204 / COLUMNS
const CELLS = Array.from({ length: COLUMNS * 7 }, (_, i) => {
    const col = i % COLUMNS
    const row = Math.floor(i / COLUMNS)
    return { col, row, on: LETTERS[Math.floor(col / 4)][row - 1]?.[col % 4] === 'x' }
})

const Contributions = () => (
    <svg className={styles.graph} viewBox={`0 0 204 ${PITCH * 7}`} aria-hidden="true">
        {CELLS.map(({ col, row, on }) => (
            <rect
                key={`${col}-${row}`}
                className={on ? styles.commit : undefined}
                style={on ? { '--col': col } : undefined}
                x={col * PITCH}
                y={row * PITCH}
                width={PITCH - 2}
                height={PITCH - 2}
                rx="1.5"
            />
        ))}
    </svg>
)

// The usernames show in a card around each button, so people can still find the account if the link
// fails or, like LinkedIn, asks them to log in first.
const SOCIALS = [
    { id: 'linkedin', label: 'LinkedIn', username: 'hirbod03', url: 'https://www.linkedin.com/in/hirbod03/', Icon: LinkedInIcon, Art: Network },
    { id: 'github', label: 'GitHub', username: 'Hirbod03', url: 'https://github.com/Hirbod03', Icon: GitHubIcon, Art: Contributions },
]

function SocialLinks() {
    const [openId, setOpenId] = useState(null)
    const close = () => setOpenId(null)

    useEffect(() => {
        if (!openId) return
        const onKeyDown = e => e.key === 'Escape' && setOpenId(null)
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [openId])

    return SOCIALS.map(({ id, label, username, url, Icon, Art }) => (
        <div
            key={id}
            className={`${styles.social} ${styles[id]} ${openId === id ? styles.open : ''}`}
            // A tap goes straight to the link, so it shouldn't flash the card open
            onPointerEnter={e => e.pointerType !== 'touch' && setOpenId(id)}
            onPointerLeave={close}
            onFocus={e => e.target.matches(':focus-visible') && setOpenId(id)}
            onBlur={close}
        >
            <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${label} profile`} aria-describedby={`${id}-username`} className={`btn btnGhost btnIcon ${styles.link}`}>
                <Icon />
            </a>
            {/* Outside the link, so the username can be selected and copied */}
            <div id={`${id}-username`} role="tooltip" className={styles.card}>
                <span className={styles.tab} aria-hidden="true" />
                <div className={styles.body}>
                    <span className={styles.watermark} aria-hidden="true"><Icon /></span>
                    <span className={styles.label}>{label}</span>
                    <span className={styles.username}>{username}</span>
                    <Art />
                </div>
            </div>
        </div>
    ))
}

export default SocialLinks
