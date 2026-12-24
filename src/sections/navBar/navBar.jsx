import { useEffect, useState } from 'react';
import styles from './navBarStyles.module.css';
import { useTheme } from '../../common/ThemeContext.jsx';

const links = [
  { href: '#hero', label: 'Home' },
  { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  { href: '#contact', label: 'Contact' },
];

// True only when launched from an iOS home screen icon. display-mode: standalone doesn't match there
// because the site has no web manifest
const isIOSWebApp = window.navigator.standalone === true;

const SunIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);

const MoonIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);

const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [tintKey, setTintKey] = useState(theme);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Wait out the 0.3s theme fade before replacing the strip, or iOS picks up the old colour
  useEffect(() => {
    if (!isIOSWebApp) return;
    const id = setTimeout(() => setTintKey(theme), 400);
    return () => clearTimeout(id);
  }, [theme]);

  return (
    <>
      {/* A new key makes a new element, so iOS re-reads the status bar colour after each switch */}
      {isIOSWebApp && <div key={tintKey} className={styles.statusBarTint} aria-hidden="true" />}
      <nav className={`${styles.navbar} ${scrolled ? styles.scrolled : ''}`} aria-label="Main navigation">
        <div className={styles.inner}>
          <a href="#hero" className={styles.brand} aria-label="Hirbod Hosseini, back to top">
            HH
          </a>
          <ul className={styles.navList}>
            {links.map(link => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={styles.themeToggle}
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {theme === 'light' ? <MoonIcon /> : <SunIcon />}
          </button>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
