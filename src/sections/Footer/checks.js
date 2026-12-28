// The measurements behind the footer's "How it's built" list. They read the live page, so they can fail.

// Text, links, buttons and images that stick out past the sides of the window. The page hides sideways
// overflow, so its scroll width alone would miss them. tests/layout.spec.js runs this too: Playwright
// sends the function's source to the browser, so it can't use anything from outside itself.
export function findCutOff() {
  const edge = document.documentElement.clientWidth;
  return [...document.querySelectorAll(':is(main, footer) :is(h1, h2, h3, p, li, a, button, img)')]
    .filter(el => !el.closest('[aria-hidden="true"], [role="tooltip"]'))
    .filter(el => {
      const { left, right } = el.getBoundingClientRect();
      return left < -1 || right > edge + 1;
    })
    .map(el => `${el.tagName}: ${el.textContent.trim().slice(0, 40)}`);
}

// Relative luminance of a #rrggbb colour, as WCAG defines it
const luminance = hex => {
  const [r, g, b] = [1, 3, 5]
    .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// The lowest contrast ratio between the current theme's body text colours and what they sit on
export function bodyTextContrast() {
  const css = getComputedStyle(document.body);
  const read = token => luminance(css.getPropertyValue(token).trim());
  const ratios = ['--text', '--muted'].flatMap(text => ['--bg', '--surface'].map(background => {
    const [dark, light] = [read(text), read(background)].sort((a, b) => a - b);
    return (light + 0.05) / (dark + 0.05);
  }));
  return Math.min(...ratios);
}

// Compressed size of the site's own JavaScript, including files that came from the browser's cache
export function javaScriptKB() {
  const bytes = performance.getEntriesByType('resource')
    .filter(({ name }) => name.startsWith(window.location.origin) && new URL(name).pathname.endsWith('.js'))
    .reduce((total, entry) => total + entry.encodedBodySize, 0);
  return bytes / 1000;
}
