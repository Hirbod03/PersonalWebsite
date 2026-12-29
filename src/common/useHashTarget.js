import { useEffect } from 'react'

// For a visitor arriving on a link such as hirbod.site/#projects. The browser looks for the section once,
// before it has loaded, and then the sections above can still push it down as they arrive. This keeps it
// in view until the visitor does something themselves.
export default function useHashTarget() {
  useEffect(() => {
    const id = window.location.hash.slice(1)
    // On a reload or the back button, the browser restores the scroll position itself
    const [visit] = performance.getEntriesByType('navigation')
    if (!id || visit?.type !== 'navigate') return

    const listeners = new AbortController()
    const observer = new ResizeObserver(() =>
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }))
    const stop = () => {
      observer.disconnect()
      listeners.abort()
    }
    observer.observe(document.body)
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(type, stop, { passive: true, signal: listeners.signal })
    }
    return stop
  }, [])
}
