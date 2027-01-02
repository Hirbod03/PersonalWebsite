// The measurements behind the footer's "How it's built" list. They read the live page, so they can fail.

// Text, links, buttons and images that stick out past the sides of the window. The page hides sideways
// overflow, so its scroll width alone would miss them. tests/layout.spec.js runs this too: Playwright
// sends the function's source to the browser, so it can't use anything from outside itself. Rows that are
// meant to scroll sideways are marked, and what's in them doesn't count.
export function findCutOff() {
  const edge = document.documentElement.clientWidth;
  return [...document.querySelectorAll(':is(main, footer) :is(h1, h2, h3, p, li, a, button, img)')]
    .filter(el => !el.closest('[aria-hidden="true"], [role="tooltip"], [data-scrolls-sideways]'))
    .filter(el => {
      const { left, right } = el.getBoundingClientRect();
      return left < -1 || right > edge + 1;
    })
    .map(el => `${el.tagName}: ${el.textContent.trim().slice(0, 40)}`);
}

// [red, green, blue, alpha] from a #rrggbb or rgba() colour
const parse = color => (color.startsWith('#')
  ? [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)).concat(1)
  : color.match(/[\d.]+/g).map(Number));

// What a see-through colour looks like on top of a solid one
const layer = ([r, g, b, alpha], below) => [r, g, b].map((c, i) => c * alpha + below[i] * (1 - alpha));

// Relative luminance, as WCAG defines it
const luminance = color => {
  const [r, g, b] = color
    .map(c => c / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a, b) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

// The lowest contrast ratio between the current theme's text colours and what they sit on. Accent text
// also sits on its own tint, in the badges, which is the hardest to read.
export function textContrast() {
  const css = getComputedStyle(document.body);
  const [text, muted, accent, tint, ...backgrounds] = ['--text', '--muted', '--accent', '--accent-soft', '--bg', '--surface']
    .map(token => parse(css.getPropertyValue(token).trim()));
  const ratios = backgrounds.flatMap(background => [
    ...[text, muted, accent].map(color => contrast(color.slice(0, 3), background.slice(0, 3))),
    contrast(accent.slice(0, 3), layer(tint, background)),
  ]);
  return Math.min(...ratios);
}

// Compressed size of the site's own JavaScript, including files that came from the browser's cache
export function javaScriptKB() {
  const bytes = performance.getEntriesByType('resource')
    .filter(({ name }) => name.startsWith(window.location.origin) && new URL(name).pathname.endsWith('.js'))
    .reduce((total, entry) => total + entry.encodedBodySize, 0);
  return bytes / 1000;
}
