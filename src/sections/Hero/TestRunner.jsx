import { useCallback, useEffect, useRef, useState } from 'react';
import styles from './TestRunner.module.css';

// The "suite" is a light-hearted take on the resume, written as an XCTest case
const TESTS = [
  'testIOSAndAndroidApps',
  'testRealDeviceRunsOnPerfecto',
  'testAPIsWithPostman',
  'testReleaseRegressions',
  'testExploratoryPasses',
  'testCIPipelines',
];
const FLAKY_INDEX = TESTS.length - 1;
const STORAGE_KEY = 'buttonPresses';

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const reducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const seconds = ms => `${(ms / 1000).toFixed(3)}s`;

const ICONS = { idle: '○', running: '◌', pass: '✓', fail: '✗', retry: '↻' };

// The symbols macOS shows on the window buttons: close, minimize, zoom
const LIGHTS = [
  'M3 3l4 4M7 3l-4 4',
  'M2.4 5h5.2',
  'M4 2.8h3.2V6zM2.8 4v3.2H6z',
];

function readPresses() {
  try {
    return Number(localStorage.getItem(STORAGE_KEY)) || 0;
  } catch {
    return 0;
  }
}

function TestRunner({ onPass }) {
  const [rows, setRows] = useState(() => TESTS.map(() => ({ status: 'idle', ms: null })));
  const [phase, setPhase] = useState('idle'); // idle | running | done
  const [presses, setPresses] = useState(readPresses);
  const [summary, setSummary] = useState(null);
  const runId = useRef(0);

  // Cancel any in-flight run on unmount
  useEffect(() => () => { runId.current += 1; }, []);

  const setRow = (i, patch) =>
    setRows(prev => prev.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));

  const run = useCallback(async () => {
    const id = ++runId.current;
    const alive = () => runId.current === id;
    const speed = reducedMotion() ? 0.15 : 1;
    // Roughly one run in three, the last test flakes and needs a retry
    const flaky = Math.random() < 0.35;

    const next = presses + 1;
    setPresses(next);
    try { localStorage.setItem(STORAGE_KEY, String(next)); } catch { /* storage unavailable */ }

    setPhase('running');
    setSummary(null);
    setRows(TESTS.map(() => ({ status: 'idle', ms: null })));

    let total = 0;
    for (let i = 0; i < TESTS.length; i++) {
      setRow(i, { status: 'running' });
      const ms = 40 + Math.floor(Math.random() * 260);
      await sleep((ms + 120) * speed);
      if (!alive()) return;

      if (flaky && i === FLAKY_INDEX) {
        setRow(i, { status: 'fail', ms });
        await sleep(650 * speed);
        if (!alive()) return;
        setRow(i, { status: 'retry', ms: null });
        const retryMs = 60 + Math.floor(Math.random() * 120);
        await sleep((retryMs + 300) * speed);
        if (!alive()) return;
        setRow(i, { status: 'pass', ms: retryMs, retried: true });
        total += ms + retryMs;
      } else {
        setRow(i, { status: 'pass', ms });
        total += ms;
      }
    }

    setSummary({ passed: TESTS.length, flaky, seconds: (total / 1000).toFixed(2) });
    setPhase('done');
    onPass?.();
  }, [presses, onPass]);

  const done = rows.filter(r => r.status === 'pass').length;
  const progress = done / TESTS.length;

  return (
    <div className={styles.runner}>
      <div className={styles.window}>
        <div className={styles.titleBar}>
          <span className={styles.dots} aria-hidden="true">
            {LIGHTS.map(d => <i key={d}><svg viewBox="0 0 10 10"><path d={d} /></svg></i>)}
          </span>
          <span className={styles.fileName}>HirbodTests.swift</span>
          <span className={styles.counter} title="Times this button has been pressed in this browser">
            presses: <b>{presses}</b>
          </span>
        </div>

        <div className={styles.body}>
          <p className={styles.describe}>
            <span className={styles.keyword}>final class</span> <span className={styles.string}>HirbodTests</span>: <span className={styles.type}>XCTestCase</span> {'{'}
          </p>
          <ul className={styles.list}>
            {rows.map((row, i) => (
              <li key={TESTS[i]} className={styles[row.status]}>
                <span className={styles.icon} aria-hidden="true">{ICONS[row.status]}</span>
                <span className={styles.name}>
                  {TESTS[i]}()
                  {row.status === 'fail' && <>{" "}<em className={styles.note}>flaky?</em></>}
                  {row.status === 'retry' && <>{" "}<em className={styles.note}>retrying 2/3</em></>}
                  {row.retried && row.status === 'pass' && <>{" "}<em className={styles.note}>retried</em></>}
                </span>
                <span className={styles.ms}>{row.ms != null ? seconds(row.ms) : ''}</span>
              </li>
            ))}
          </ul>
          <p className={styles.closing}>{'}'}</p>
        </div>

        <div className={styles.footer}>
          <div className={styles.progress} aria-hidden="true">
            <span style={{ transform: `scaleX(${progress})` }} />
          </div>
          <p className={styles.summary} aria-live="polite">
            {phase === 'idle' && <span className={styles.hint}>Waiting for a button press…</span>}
            {phase === 'running' && <span>Testing {Math.min(done + 1, TESTS.length)}/{TESTS.length}…</span>}
            {phase === 'done' && summary && (
              <>
                <span className={styles.passText}>** TEST SUCCEEDED **</span>
                <span className={styles.muted}> · {summary.passed} passed</span>
                {summary.flaky && <span className={styles.flakyText}> · 1 flaky</span>}
                <span className={styles.muted}> · {summary.seconds}s</span>
              </>
            )}
          </p>
        </div>
      </div>

      <div className={styles.pressArea}>
        <button
          type="button"
          className={`${styles.keycap} ${phase === 'idle' ? styles.invite : ''}`}
          onClick={phase === 'running' ? undefined : run}
          // Not `disabled`, which would drop keyboard focus in the middle of a run
          aria-disabled={phase === 'running'}
          aria-label={phase === 'done' ? 'Run the test suite again' : 'Press to run the test suite'}
        >
          <span className={styles.keycapTop}>{phase === 'done' ? 'again' : 'press'}</span>
        </button>
        <span className={styles.pressLabel}>
          {phase === 'running' ? 'running…' : 'run tests'}
        </span>
      </div>
    </div>
  );
}

export default TestRunner;
