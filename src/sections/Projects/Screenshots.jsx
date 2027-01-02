import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../common/ThemeContext.jsx';
import styles from './Screenshots.module.css';

const Chevron = ({ d }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

// A row of captioned screenshots to swipe through, like the ones on an App Store page
function Screenshots({ name, folder, screens }) {
  const { theme } = useTheme();
  const row = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  // Hides the arrow that has nowhere left to go
  useEffect(() => {
    const el = row.current;
    const update = () => {
      const start = el.scrollLeft < 2;
      const end = el.scrollLeft + el.clientWidth > el.scrollWidth - 2;
      setEdges(old => (old.start === start && old.end === end ? old : { start, end }));
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const move = direction => row.current.scrollBy({ left: direction * row.current.clientWidth * 0.75 });

  return (
    <div className={styles.screenshots}>
      {/* Focusable, so that the arrow keys can scroll it. The attribute is for the footer's checks. */}
      <div ref={row} className={styles.row} role="region" aria-label={`Screenshots of ${name}`} tabIndex={0} data-scrolls-sideways>
        <ul className={styles.list}>
          {screens.map(({ id, caption, alt, color }) => (
            <li key={id} className={styles.panel} data-color={color}>
              <p className={styles.caption}>{caption}</p>
              <img
                className={styles.phone}
                src={`${folder}/${id}-${theme === 'dark' ? 'dark' : 'light'}.webp`}
                alt={alt}
                width="480"
                height="1044"
                loading="lazy"
                decoding="async"
              />
            </li>
          ))}
        </ul>
      </div>
      {/* For a mouse. Touch screens swipe, and the keyboard has the row itself. */}
      <div className={styles.arrows} aria-hidden="true">
        <button type="button" tabIndex={-1} hidden={edges.start} onClick={() => move(-1)}><Chevron d="m15 5-7 7 7 7" /></button>
        <button type="button" tabIndex={-1} hidden={edges.end} onClick={() => move(1)}><Chevron d="m9 5 7 7-7 7" /></button>
      </div>
    </div>
  );
}

export default Screenshots;
