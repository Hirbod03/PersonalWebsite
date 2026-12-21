import { marked } from 'marked';

// Posts are Markdown files in /content/blog, bundled at build time.
// Publishing means committing a file to this repo, so only people with
// push access (the site owner) can post. There is no admin page or API.
const files = import.meta.glob('/content/blog/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const WORDS_PER_MINUTE = 220;

// Reads the small "--- key: value ---" block at the top of a post.
// Supports plain strings, quoted strings, true/false and [a, b] lists.
function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: raw };

  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const pair = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!pair) continue;
    const [, key, rawValue] = pair;
    let value = rawValue.trim();
    if (value.startsWith('[') && value.endsWith(']')) {
      value = value
        .slice(1, -1)
        .split(',')
        .map(item => unquote(item.trim()))
        .filter(Boolean);
    } else if (value === 'true' || value === 'false') {
      value = value === 'true';
    } else {
      value = unquote(value);
    }
    data[key] = value;
  }
  return { data, body: raw.slice(match[0].length) };
}

function unquote(value) {
  const quoted = value.match(/^(['"])(.*)\1$/);
  return quoted ? quoted[2] : value;
}

function slugFromPath(path) {
  return path.split('/').pop().replace(/\.md$/, '');
}

function toPost(path, raw) {
  // Drafts arrive empty in production builds (see vite.config.js)
  if (!raw) return null;
  const { data, body } = parseFrontmatter(raw);
  const slug = slugFromPath(path);
  const words = body.trim().split(/\s+/).filter(Boolean).length;

  if (!data.title || !data.date) {
    console.warn(`Blog post "${slug}" needs a title and a date in its frontmatter; skipping it.`);
    return null;
  }

  return {
    slug,
    title: data.title,
    date: data.date,
    summary: data.summary ?? '',
    tags: Array.isArray(data.tags) ? data.tags : [],
    draft: data.draft === true,
    readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
    body,
  };
}

// Drafts show up with `npm run dev` so you can preview them. In a build they're
// already stripped by vite.config.js; this filter is a second line of defence.
const showDrafts = import.meta.env.DEV;

export const posts = Object.entries(files)
  .map(([path, raw]) => toPost(path, raw))
  .filter(post => post && (showDrafts || !post.draft))
  .sort((a, b) => b.date.localeCompare(a.date));

export function getPost(slug) {
  return posts.find(post => post.slug === slug) ?? null;
}

export function renderPost(post) {
  return marked.parse(post.body);
}

// Dates are written as YYYY-MM-DD; format them in UTC so they never shift a day.
export function formatDate(date) {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString('en-CA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
