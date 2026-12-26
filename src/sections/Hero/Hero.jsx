import { useCallback, useRef, useState } from 'react'
import styles from './HeroStyles.module.css'
import CV from '../../assets/cv.pdf'
import DotField from './DotField.jsx'
import TestRunner from './TestRunner.jsx'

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

// The usernames show in a card under each button, so people can still find the account if the link
// fails or, like LinkedIn, asks them to log in first.
const SOCIALS = [
    { id: 'linkedin', label: 'LinkedIn', username: 'hirbod03', url: 'https://www.linkedin.com/in/hirbod03/', Icon: LinkedInIcon },
    { id: 'github', label: 'GitHub', username: 'Hirbod03', url: 'https://github.com/Hirbod03', Icon: GitHubIcon },
]

function Hero() {
    // Bumped each time the suite passes; the dot field ripples outward from the runner
    const [pulse, setPulse] = useState(0)
    const runnerRef = useRef(null)
    const handlePass = useCallback(() => setPulse(p => p + 1), [])

    return (
        // heroSection class is used by BackToTopButton to measure the hero
        <section id="hero" className={`${styles.hero} heroSection`} aria-label="Hero section">
            <DotField pulse={pulse} originRef={runnerRef} />
            <div className={`page ${styles.grid}`}>
                <div className={styles.intro}>
                    <picture>
                        <source srcSet="/assets/hero.webp" type="image/webp" />
                        <img
                            className={styles.avatar}
                            src="/assets/hero.png"
                            alt="Profile image of Hirbod Hosseini"
                            width="800"
                            height="800"
                            fetchpriority="high"
                            decoding="async"
                        />
                    </picture>

                    <h1 className={styles.name}>Hirbod<br />Hosseini</h1>
                    <h2 className={styles.tagline}>
                        <span aria-hidden="true">&gt;</span> Quality Engineer
                    </h2>
                    <p className={styles.description}>
                        Mobile Quality Engineer at TCS in Toronto. I test iOS and Android apps on real devices, from API checks to release regressions.
                    </p>

                    <div className={styles.actions}>
                        <a href={CV} download className="btn btnPrimary" aria-label="Download resume">
                            Resume
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M12 4v12M6 10l6 6 6-6M5 20h14" />
                            </svg>
                        </a>
                        {SOCIALS.map(({ id, label, username, url, Icon }) => (
                            <div key={id} className={styles.social}>
                                <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${label} profile`} aria-describedby={`${id}-username`} className="btn btnGhost btnIcon">
                                    <Icon />
                                </a>
                                {/* Outside the link, so the username can be selected and copied */}
                                <div id={`${id}-username`} role="tooltip" className={styles.socialCard}>
                                    <span className={styles.socialLabel}>{label}</span>
                                    <span className={styles.socialUsername}>{username}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div ref={runnerRef} className={styles.runnerWrap}>
                    <TestRunner onPass={handlePass} />
                </div>
            </div>
        </section>
    )
}

export default Hero
