// The test dashboard's page: main's latest run in full, then every recent run.
const escape = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
export const seconds = ms => `${(ms / 1000).toFixed(1)}s`
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
const time = iso => `<time datetime="${iso}">${iso.slice(0, 16).replace('T', ' ')} UTC</time>`
export const isFailed = test => test.status === 'failed' || test.status === 'broken'
export const groupBy = (items, key) => items.reduce((groups, item) => groups.set(item[key], [...(groups.get(item[key]) ?? []), item]), new Map())

const LABELS = { passed: 'Passed', failed: 'Failed', broken: 'Failed', skipped: 'Skipped', unknown: 'Unknown' }
const MARKS = { passed: '✓', failed: '✗', broken: '✗', skipped: '–', unknown: '?' }

export const BROWSERS = { chromium: 'Chromium', webkit: 'WebKit' }
// "test-runner.spec.js" becomes "Test runner"
export const suiteName = file => {
  if (file === 'pitchviz.spec.js') return 'PitchViz'
  const words = file.replace(/\.spec\.js$/, '').replaceAll('-', ' ')
  return words[0].toUpperCase() + words.slice(1)
}

export const testUrl = (run, test) => `runs/${run.number}/#${encodeURIComponent(test.id)}`
export const errorMessage = test => (test.error ?? 'No error message').split('\n\nCall log')[0]

export function headline(run) {
  const failures = run.tests.filter(isFailed).length
  if (failures) return `${plural(failures, 'test')} failing`
  // A run can also fail outside its tests, for example by timing out
  return run.status === 'passed' ? 'All tests pass' : 'The run failed'
}

const source = (run, repoUrl) => [
  run.pr ? `<a href="${repoUrl}/pull/${run.pr}">PR #${run.pr}</a>` : `<span>${escape(run.branch)}</span>`,
  `<a href="${repoUrl}/commit/${run.sha}"><code>${run.sha.slice(0, 7)}</code></a>`,
].join(' · ')

const failure = run => test => `
      <article class="failure">
        ${test.screenshot ? `<a class="shot" href="${testUrl(run, test)}"><img src="runs/${run.number}/${escape(test.screenshot)}" alt="Screenshot when “${escape(test.name)}” failed" loading="lazy"></a>` : ''}
        <div>
          <h3><a href="${testUrl(run, test)}">${escape(test.name)}</a></h3>
          <p class="muted">${escape(suiteName(test.file))} · ${escape(BROWSERS[test.browser] ?? test.browser)}</p>
          <pre>${escape(errorMessage(test))}</pre>
        </div>
      </article>`

function suites(run) {
  const browsers = [...new Set(run.tests.map(t => t.browser))].sort()
  const cell = test => test
    ? `<td><a class="result ${isFailed(test) ? 'failed' : test.status}" href="${testUrl(run, test)}" aria-label="${LABELS[test.status]} in ${seconds(test.duration)}, see the steps"><b>${MARKS[test.status]}</b> ${seconds(test.duration)}${test.retries ? ' <i>retried</i>' : ''}</a></td>`
    : '<td class="muted">–</td>'

  return [...groupBy(run.tests, 'file')].sort(([a], [b]) => a.localeCompare(b)).map(([file, tests]) => `
      <table>
        <thead><tr><th scope="col">${escape(suiteName(file))}</th>${browsers.map(b => `<th scope="col">${escape(BROWSERS[b] ?? b)}</th>`).join('')}</tr></thead>
        <tbody>${[...groupBy(tests, 'name')].sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })).map(([name, results]) => `
          <tr><th scope="row">${escape(name)}</th>${browsers.map(b => cell(results.find(r => r.browser === b))).join('')}</tr>`).join('')}
        </tbody>
      </table>`).join('')
}

const runRow = repoUrl => run => {
  const failures = run.tests.filter(isFailed).length
  return `
        <li>
          <span class="badge ${run.status}">${LABELS[run.status]}</span>
          <div class="what">
            <a class="title" href="runs/${run.number}/">${escape(run.title)}</a>
            <p class="muted">Run ${run.number} · ${source(run, repoUrl)}</p>
          </div>
          <p class="numbers">${failures ? `${failures} of ${run.tests.length} failed` : `${run.tests.length} tests`} · ${seconds(run.duration)}<br><span class="muted">${time(run.finishedAt)}</span></p>
        </li>`
}

export function renderDashboard(runs, repoUrl) {
  const lead = runs.find(run => run.main) ?? runs[0]
  const failures = lead.tests.filter(isFailed)
  const passed = lead.tests.filter(t => t.status === 'passed').length

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="robots" content="noindex">
<title>hirbod.site tests: ${headline(lead).toLowerCase()}</title>
<link rel="icon" href="https://hirbod.site/favicon.ico">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@600;700&display=swap">
<style>
  /* The colours and fonts match src/App.css */
  :root {
    --bg: #f5f4ef; --surface: #fff; --surface-2: #eeede6; --border: #e2e0d7; --text: #17171b; --muted: #5f5f68;
    --accent: #0a8f4e; --accent-soft: rgba(10, 143, 78, .1); --fail: #c92f2f; --fail-soft: rgba(217, 58, 58, .1);
    --mono: 'JetBrains Mono', ui-monospace, monospace;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #0c0d0f; --surface: #141619; --surface-2: #1b1e22; --border: #262a30; --text: #ececee; --muted: #9a9ca4;
      --accent: #3ddc84; --accent-soft: rgba(61, 220, 132, .12); --fail: #ff6b6b; --fail-soft: rgba(255, 107, 107, .12);
    }
  }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--text); font: 15px/1.55 Inter, system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
  .page { max-width: 1000px; margin: 0 auto; padding: 0 20px 72px; }
  h1, h2, h3, p, pre, ul { margin: 0; padding: 0; }
  h1, h2 { font-family: 'Space Grotesk', system-ui, sans-serif; letter-spacing: -.02em; }
  a { color: inherit; text-decoration-color: var(--border); text-underline-offset: 3px; }
  a:hover { text-decoration-color: currentColor; }
  a:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 4px; }
  code, pre { font-family: var(--mono); font-size: 13px; }
  .muted { color: var(--muted); }

  header { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 24px; padding: 24px 0 48px; }
  header a { text-decoration: none; font-weight: 500; }
  header nav { display: flex; gap: 20px; color: var(--muted); }
  .lead { display: grid; gap: 10px; margin-bottom: 40px; }
  .lead .eyebrow { font: 500 14px var(--mono); color: var(--accent); }
  .lead.failed .eyebrow { color: var(--fail); }
  h1 { font-size: clamp(38px, 7vw, 64px); line-height: 1; }
  .button { justify-self: start; margin-top: 10px; padding: 10px 20px; border-radius: 99px; background: var(--text); color: var(--bg); font-weight: 600; text-decoration: none; }
  h2 { margin: 48px 0 16px; font-size: 24px; }

  table, .runs, .failure { width: 100%; background: var(--surface); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; }
  table { margin-bottom: 16px; border-collapse: separate; border-spacing: 0; table-layout: fixed; }
  th, td { padding: 9px 16px; text-align: left; vertical-align: baseline; }
  thead th { background: var(--surface-2); font-size: 13px; font-weight: 600; }
  thead th:not(:first-child) { width: 150px; }
  tbody th { font-weight: 400; overflow-wrap: anywhere; }
  tbody tr > * { border-top: 1px solid var(--border); }
  .result { font: 13px var(--mono); color: var(--muted); text-decoration: none; white-space: nowrap; }
  .result:hover { text-decoration: underline; }
  .result b { color: var(--accent); }
  .result.failed, .result.failed b { color: var(--fail); }
  .result.skipped b, .result.unknown b { color: var(--muted); }

  .failure { display: grid; gap: 20px; padding: 16px; margin-bottom: 16px; }
  .failure h3 { font-size: 16px; }
  .failure pre { margin-top: 12px; padding: 12px; border-radius: 10px; background: var(--fail-soft); white-space: pre-wrap; overflow-wrap: anywhere; }
  .shot img { display: block; width: 100%; max-height: 320px; object-fit: contain; background: var(--surface-2); border: 1px solid var(--border); border-radius: 10px; }

  .runs { list-style: none; }
  .runs li { display: grid; grid-template-columns: 74px 1fr auto; gap: 4px 16px; align-items: center; padding: 14px 16px; }
  .runs li + li { border-top: 1px solid var(--border); }
  .runs .title { font-weight: 500; overflow-wrap: anywhere; }
  .runs p { font-size: 13px; }
  .numbers { text-align: right; font-variant-numeric: tabular-nums; }
  .badge { justify-self: start; padding: 2px 10px; border-radius: 99px; font-size: 13px; font-weight: 500; background: var(--accent-soft); color: var(--accent); }
  .badge.failed { background: var(--fail-soft); color: var(--fail); }

  @media (width >= 700px) {
    .failure { grid-template-columns: 300px 1fr; }
    .failure > div:only-child { grid-column: 1 / -1; }
  }
  @media (width < 600px) {
    th, td { padding: 9px 12px; }
    thead th:not(:first-child) { width: 88px; }
    .result i { display: block; }
    .runs li { grid-template-columns: 1fr; }
    .numbers { text-align: left; }
  }
</style>
</head>
<body>
<div class="page">
  <header>
    <a href="https://hirbod.site">hirbod.site</a>
    <nav><a href="#tests">Tests</a><a href="#runs">Runs</a><a href="${repoUrl}">GitHub</a></nav>
  </header>
  <main>
    <section class="lead ${lead.status}">
      <p class="eyebrow">&gt; ${lead.main ? 'main' : escape(lead.branch)}, run ${lead.number}</p>
      <h1>${headline(lead)}</h1>
      <p>${passed} of ${lead.tests.length} passed in ${seconds(lead.duration)}, ${time(lead.finishedAt)}</p>
      <p class="muted">${escape(lead.title)} · ${source(lead, repoUrl)}</p>
      <a class="button" href="runs/${lead.number}/">Open full report</a>
    </section>
${failures.length ? `
    <section aria-labelledby="failures">
      <h2 id="failures">Failures</h2>${failures.map(failure(lead)).join('')}
    </section>` : ''}
    <section aria-labelledby="tests">
      <h2 id="tests">Tests</h2>
      <p class="muted" style="margin: -10px 0 16px">Select a result to see its steps.</p>${suites(lead)}
    </section>
    <section aria-labelledby="runs">
      <h2 id="runs">Recent runs</h2>
      <ul class="runs">${runs.map(runRow(repoUrl)).join('')}
      </ul>
    </section>
  </main>
</div>
<script>
  for (const el of document.querySelectorAll('time')) {
    el.textContent = new Date(el.dateTime).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
  }
</script>
</body>
</html>
`
}
