import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import styles from './navBarStyles.module.css';
import { useTheme } from '../../common/ThemeContext.jsx';
import { posts } from '../../blog/posts.js';

const links = [
  { href: '#hero', label: 'Home' },
  { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  // Only link to the blog once there is something to read
  ...(posts.length > 0 ? [{ href: '#blog', label: 'Blog' }] : []),
  { href: '#contact', label: 'Contact' },
];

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
  // On /blog pages the section links point back to the home page
  const onHome = useLocation().pathname === '/';
  const homeHref = href => (onHome ? href : `/${href}`);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className={`${styles.navbar} ${scrolled ? styles.scrolled : ''}`} aria-label="Main navigation">
      <div className={styles.inner}>
        {onHome ? (
          <a href="#hero" className={styles.brand} aria-label="Hirbod Hosseini, back to top">
            HH
          </a>
        ) : (
          <Link to="/" className={styles.brand} aria-label="Hirbod Hosseini, home page">
            HH
          </Link>
        )}
        <ul className={styles.navList}>
          {links.map(link => (
            <li key={link.href}>
              {/* Off the home page, "Blog" goes to the full post list */}
              {!onHome && link.href === '#blog' ? (
                <Link to="/blog">{link.label}</Link>
              ) : (
                <a href={homeHref(link.href)}>{link.label}</a>
              )}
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
  );
};

export default Navbar;
