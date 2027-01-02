import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../common/ThemeContext.jsx';
import { PARTS, SCREEN } from './cafe.js';
import styles from './CafeDialog.module.css';

const percent = (points, total) => `${(points / total) * 100}%`;

// SomeView's café, where you tap a part of the screen to see which component it is and why it's there.
// It stays mounted while closed, so the parts someone found are still there when they come back.
function CafeDialog({ isOpen, onClose, repo }) {
  const { theme } = useTheme();
  const dialog = useRef(null);
  const [selected, setSelected] = useState(null);
  const [found, setFound] = useState([]);

  useEffect(() => {
    if (isOpen) dialog.current.showModal();
    else dialog.current.close();
  }, [isOpen]);

  const inspect = (part, event) => {
    setSelected(part);
    setFound(ids => (ids.includes(part.id) ? ids : [...ids, part.id]));
    event.currentTarget.scrollIntoView({ block: 'nearest' });
  };

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="cafe-title"
      onClose={onClose}
      // The content covers the whole dialog, so a click on the dialog itself is on the backdrop
      onClick={event => event.target === dialog.current && onClose()}
    >
      <div className={styles.layout}>
        <header className={styles.header}>
          <div>
            <h3 id="cafe-title" className={styles.title}>Take the café apart</h3>
            <p className={styles.hint}>
              {found.length === PARTS.length
                ? `You've identified all ${PARTS.length} parts`
                : `Tap any outlined part · ${found.length} of ${PARTS.length} found`}
            </p>
          </div>
          <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div className={styles.cafe}>
          <div className={styles.screen}>
            <img
              src={`/assets/projects/someview-cafe-${theme === 'dark' ? 'dark' : 'light'}.webp`}
              alt="A café order screen in SomeView"
              width={SCREEN.width}
              height={SCREEN.height}
              loading="lazy"
            />
            {PARTS.map(part => {
              const [left, top, width, height] = part.box;
              const isFound = found.includes(part.id);
              return (
                <button
                  key={part.id}
                  type="button"
                  className={styles.part}
                  style={{
                    left: percent(left, SCREEN.width),
                    top: percent(top, SCREEN.height),
                    width: percent(width, SCREEN.width),
                    height: percent(height, SCREEN.height),
                  }}
                  data-found={isFound}
                  aria-pressed={selected === part}
                  aria-label={`Inspect ${part.label}${isFound ? ', found' : ''}`}
                  onClick={event => inspect(part, event)}
                />
              );
            })}
          </div>
        </div>

        {/* Focusable, so that the keyboard can scroll it */}
        <div className={styles.panel} role="region" aria-label="About this part" aria-live="polite" tabIndex={0}>
          {selected ? (
            <>
              <div>
                <h4 className={styles.component}>{selected.component}</h4>
                <p className={styles.muted}>{selected.summary}</p>
              </div>
              <div>
                <p className={styles.label}>Why it&apos;s here</p>
                <p>{selected.reason}</p>
              </div>
              <pre className={styles.code}><code>{selected.code}</code></pre>
            </>
          ) : (
            <p className={styles.muted}>
              This is a screen from the app. Every part of it is a standard iOS component. Tap one to see
              which it is, why it was chosen and the code behind it.
            </p>
          )}
          {found.length === PARTS.length && (
            <p className={styles.done}>
              That&apos;s all of them. In <a href={repo} target="_blank" rel="noopener noreferrer">the app</a>, each
              one opens a lesson where you can play with it.
            </p>
          )}
        </div>
      </div>
    </dialog>
  );
}

export default CafeDialog;
