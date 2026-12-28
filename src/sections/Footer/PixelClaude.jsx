import styles from './PixelClaude.module.css';

// The pixel character from Claude Code's welcome screen. Each unit of the viewBox is one of its pixels.
const PixelClaude = () => (
  <svg className={styles.claude} viewBox="1 0 16 10" width="32" height="20" aria-hidden="true">
    {/* The legs start behind the body, so no gap opens when it bobs up */}
    <path className={styles.legsA} d="M4 6h1v4H4zM11 6h1v4h-1z" />
    <path className={styles.legsB} d="M6 6h1v4H6zM13 6h1v4h-1z" />
    <g className={styles.body}>
      <path d="M3 0h12v8H3z" />
      <path className={styles.arms} d="M1 4h3v2H1zM14 4h3v2h-3z" />
      <path className={styles.eyes} d="M5 2h1v2H5zM12 2h1v2h-1z" />
    </g>
  </svg>
);

export default PixelClaude;
