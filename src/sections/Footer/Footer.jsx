import { useEffect, useRef, useState } from 'react';
import styles from './FooterStyles.module.css';
import { useTheme } from '../../common/ThemeContext.jsx';
import { bodyTextContrast, findCutOff, javaScriptKB } from './checks';

const REPO = 'https://github.com/Hirbod03/PersonalWebsite';
const DASHBOARD = 'https://hirbod03.github.io/PersonalWebsite/';
const HASH = '#built'; // hirbod.site/#built opens the list straight away
const MIN_CONTRAST = 4.5; // WCAG AA for body text
const JS_BUDGET_KB = 100;

const source = path => ({ label: path.split('/').pop(), url: `${REPO}/blob/main/${path}` });

const ARCHITECTURE = [
  {
    title: 'Structure',
    note: 'A static React app built with Vite, with no backend and two pages: this one and PitchViz. Each section here is a folder with its own component and CSS module, and one config file turns them on or off.',
    links: [source('src/main.jsx'), source('src/sections.config.js')],
  },
  {
    title: 'Loading',
    note: 'The navbar and hero come in the first file. The sections below them load right after in smaller files, so the top of the page never waits for the rest. PitchViz only loads when you open it.',
    links: [source('src/App.jsx')],
  },
  {
    title: 'Publishing',
    note: 'GitHub Actions tests every pull request while Netlify builds a preview of the whole site. Merging to main puts it live.',
    links: [{ label: 'pull requests', url: `${REPO}/pulls?q=is%3Apr` }],
  },
];

const CHECKS = [
  {
    id: 'layout',
    title: 'Layout',
    note: 'Every heading, link, button and image has to fit inside the window. The Playwright suite runs this same function at six widths, from 320 to 1280px.',
    links: [source('src/sections/Footer/checks.js'), source('tests/layout.spec.js')],
  },
  {
    id: 'themes',
    title: 'Themes',
    note: `Light and dark are two sets of CSS variables. A small script applies your choice before the first paint, so there is no flash. Body text has to stay above ${MIN_CONTRAST}:1.`,
    links: [source('src/App.css'), source('index.html')],
  },
  {
    id: 'weight',
    title: 'Weight',
    note: `React and its router are the only libraries. The dots behind my name are a canvas, and the animations are CSS. The budget is ${JS_BUDGET_KB} kB.`,
    links: [source('src/sections/Hero/DotField.jsx'), source('package.json')],
  },
  {
    id: 'suite',
    title: 'Test suite',
    note: 'Playwright tests the production build in Chromium and WebKit, the engine behind Safari. Every run publishes a report, with a video and trace of anything that fails.',
    links: [{ label: 'dashboard', url: DASHBOARD }, source('.github/workflows/tests.yml')],
  },
];

const renderLinks = links => (
  <p className={styles.links}>
    {links.map(({ label, url }) => (
      <a key={url} href={url} target="_blank" rel="noopener noreferrer">{label}</a>
    ))}
  </p>
);

const measurePage = theme => {
  const cutOff = findCutOff().length;
  const contrast = bodyTextContrast();
  const kb = javaScriptKB();
  return {
    layout: { passed: cutOff === 0, value: `${cutOff} cut off at ${document.documentElement.clientWidth}px` },
    themes: { passed: contrast >= MIN_CONTRAST, value: `${contrast.toFixed(1)}:1 contrast in ${theme}` },
    weight: { passed: kb <= JS_BUDGET_KB, value: `${Math.round(kb)} kB of JavaScript` },
  };
};

function Footer() {
  const { theme } = useTheme();
  const [open, setOpen] = useState(() => window.location.hash === HASH);
  const [page, setPage] = useState({});
  const [suite, setSuite] = useState(null);
  const footerRef = useRef(null);

  // The list opens below the fold, so bring it into view
  useEffect(() => {
    if (open) footerRef.current.scrollIntoView();
  }, [open]);

  // For a visitor arriving on #built, the sections above can still be loading and push the list back
  // down. Keep it in view until they do something themselves.
  useEffect(() => {
    if (window.location.hash !== HASH) return;
    const listeners = new AbortController();
    const observer = new ResizeObserver(() => footerRef.current.scrollIntoView({ behavior: 'instant' }));
    const stop = () => {
      observer.disconnect();
      listeners.abort();
    };
    observer.observe(document.body);
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(type, stop, { passive: true, signal: listeners.signal });
    }
    return stop;
  }, []);

  // Watches the page rather than the window: after a resize, the old layout can last a few more frames.
  // Starts over when the theme changes, and measures once the new one has been applied.
  useEffect(() => {
    if (!open) return;
    let frame;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setPage(measurePage(theme)));
    });
    observer.observe(document.body);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [open, theme]);

  // main's latest run, published by scripts/publish-report.js
  useEffect(() => {
    if (!open) return;
    let current = true;
    fetch(`${DASHBOARD}latest.json`)
      .then(response => response.json())
      .then(({ status, passed, total }) => {
        if (current) setSuite({ passed: status === 'passed', value: `${passed} of ${total} passed` });
      })
      .catch(() => {}); // Without a result, the row still links to the dashboard
    return () => { current = false; };
  }, [open]);

  const results = { ...page, suite };

  return (
    <footer id="built" ref={footerRef} className={styles.footer}>
      <div className="page">
        <div className={styles.bar}>
          <p>React and plain CSS, tested on every change.</p>
          <h2 className={styles.heading}>
            <button
              type="button"
              className={styles.toggle}
              aria-expanded={open}
              aria-controls="built-list"
              onClick={() => setOpen(o => !o)}
            >
              How it&apos;s built
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
          </h2>
        </div>

        <div id="built-list" hidden={!open}>
          <ul className={styles.architecture}>
            {ARCHITECTURE.map(({ title, note, links }) => (
              <li key={title}>
                <h3 className={styles.title}>{title}</h3>
                <p className={styles.note}>{note}</p>
                {renderLinks(links)}
              </li>
            ))}
          </ul>

          <p className={styles.intro}>
            The test run at the top of this page is for show. These checks are real: the first three just ran in your
            browser, and run again if you resize the window or switch the theme.
          </p>
          <ul className={styles.rows}>
            {CHECKS.map(({ id, title, note, links }) => {
              const result = results[id];
              return (
                <li key={id} className={styles.row}>
                  <div>
                    <h3 className={styles.title}>{title}</h3>
                    {result && (
                      <p className={`${styles.result} ${result.passed ? '' : styles.failed}`}>
                        <span role="img" aria-label={result.passed ? 'Passed:' : 'Failed:'}>{result.passed ? '✓' : '✗'}</span>
                        {result.value}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className={styles.note}>{note}</p>
                    {renderLinks(links)}
                  </div>
                </li>
              );
            })}
          </ul>

          <p className={styles.thanks}>
            {/* The pixel character from Claude Code's welcome screen */}
            <svg viewBox="1 0 16 10" width="32" height="20" fill="#d97757" fillRule="evenodd" shapeRendering="crispEdges" aria-hidden="true">
              <path d="M3 0h12v4h2v2h-2v2h-1v2h-1v-2h-1v2h-1v-2H7v2H6v-2H5v2H4v-2H3V6H1V4h2zM5 2h1v2H5zM12 2h1v2h-1z" />
            </svg>
            Thanks to Claude Code for pair programming on this site.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
