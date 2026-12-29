import { useCallback, useRef, useState } from 'react'
import styles from './HeroStyles.module.css'
import CV from '../../assets/cv.pdf'
import DotField from './DotField.jsx'
import SocialLinks from './SocialLinks.jsx'
import TestRunner from './TestRunner.jsx'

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
                            width="320"
                            height="320"
                            fetchpriority="high"
                            decoding="async"
                        />
                    </picture>

                    <h1 className={styles.name}>Hirbod<br />Hosseini</h1>
                    <p className={styles.tagline}>
                        <span aria-hidden="true">&gt;</span> Quality Engineer
                    </p>
                    <p className={styles.description}>
                        Mobile Quality Engineer at TCS in Toronto. I test iOS and Android apps on real devices, from API checks to release regressions.
                    </p>

                    <div className={styles.actions}>
                        <a href={CV} download="Hirbod-Hosseini-Resume.pdf" className="btn btnPrimary" aria-label="Download resume">
                            Resume
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M12 4v12M6 10l6 6 6-6M5 20h14" />
                            </svg>
                        </a>
                        <SocialLinks />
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
