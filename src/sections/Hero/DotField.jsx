import { useEffect, useRef } from 'react';

const GAP = 26;          // px between dots
const BASE_R = 1.1;      // resting dot radius
const HOVER_R = 3;       // radius right under the cursor
const REACH = 150;       // px radius of cursor influence
const RIPPLE_MS = 1400;  // length of the "tests passed" ripple

/**
 * A canvas grid of dots behind the hero. Dots swell and turn the accent colour
 * near the pointer, and a ripple runs through them whenever `pulse` changes.
 */
function DotField({ pulse, originRef }) {
  const canvasRef = useRef(null);
  const state = useRef({ x: -9999, y: -9999, ripple: null, raf: 0, colors: null });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const s = state.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;

    const readColors = () => {
      const css = getComputedStyle(document.body);
      s.colors = {
        dot: css.getPropertyValue('--border').trim() || '#ddd',
        accent: css.getPropertyValue('--accent').trim() || '#0a8f4e',
      };
    };

    const draw = now => {
      s.raf = 0;
      ctx.clearRect(0, 0, w, h);
      const { dot, accent } = s.colors;

      let ring = null;
      if (s.ripple) {
        const t = (now - s.ripple.start) / RIPPLE_MS;
        if (t >= 1) s.ripple = null;
        else ring = { x: s.ripple.x, y: s.ripple.y, r: t * Math.hypot(w, h), fade: 1 - t };
      }

      for (let y = GAP / 2; y < h; y += GAP) {
        for (let x = GAP / 2; x < w; x += GAP) {
          const d = Math.hypot(x - s.x, y - s.y);
          let k = d < REACH ? 1 - d / REACH : 0;
          if (ring) {
            const band = Math.abs(Math.hypot(x - ring.x, y - ring.y) - ring.r);
            if (band < 40) k = Math.max(k, (1 - band / 40) * ring.fade);
          }
          ctx.beginPath();
          ctx.arc(x, y, BASE_R + (HOVER_R - BASE_R) * k * k, 0, Math.PI * 2);
          ctx.fillStyle = k > 0.15 ? accent : dot;
          ctx.globalAlpha = k > 0.15 ? 0.35 + 0.65 * k : 1;
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      if (s.ripple) schedule();
    };

    const schedule = () => {
      if (!s.raf) s.raf = requestAnimationFrame(draw);
    };

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      schedule();
    };

    const onMove = e => {
      if (reduce) return;
      const rect = canvas.getBoundingClientRect();
      s.x = e.clientX - rect.left;
      s.y = e.clientY - rect.top;
      schedule();
    };

    const onLeave = () => {
      s.x = s.y = -9999;
      schedule();
    };

    readColors();
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement);
    // Repaint in the new palette when the theme flips
    const mo = new MutationObserver(() => { readColors(); schedule(); });
    mo.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });

    const host = canvas.parentElement;
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);

    s.startRipple = () => {
      if (reduce) return;
      const rect = canvas.getBoundingClientRect();
      const o = originRef?.current?.getBoundingClientRect();
      s.ripple = {
        start: performance.now(),
        x: o ? o.left + o.width / 2 - rect.left : w / 2,
        y: o ? o.top + o.height / 2 - rect.top : h / 2,
      };
      schedule();
    };

    return () => {
      ro.disconnect();
      mo.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      s.ripple = null;
    };
  }, [originRef]);

  useEffect(() => {
    if (pulse) state.current.startRipple?.();
  }, [pulse]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    />
  );
}

export default DotField;
