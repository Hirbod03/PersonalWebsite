// The comment a run leaves on its pull request: the pigeon with the result, a table of the tests,
// then what failed or was flaky.
import { BROWSERS, errorMessage, groupBy, headline, isFailed, plural, seconds, suiteName, testUrl } from './dashboard.js'
import { pigeonFor } from './pigeon.js'

// GitHub refuses comments over 65,536 characters
const MAX_FAILURES = 10
const MAX_ERROR = 1000

const escape = text => String(text).replace(/[&<>"\\`*_~[\]|]/g, c => `&#${c.charCodeAt(0)};`)
const isFlaky = test => test.status === 'passed' && test.retries > 0
const browserName = browser => escape(BROWSERS[browser] ?? browser)
const where = test => `${escape(suiteName(test.file))} · ${browserName(test.browser)}`
// Shown as a button
const button = (label, url) => `[<kbd> ${label} </kbd>](${url})`

// The attempt is in the name because GitHub caches images by their URL
export const bannerPath = (run, theme) => `runs/${run.number}/pigeon-${run.attempt}-${theme}.svg`

function banner(run, siteUrl) {
  const image = theme => siteUrl + bannerPath(run, theme)
  return `<a href="${siteUrl}runs/${run.number}/"><picture><source media="(prefers-color-scheme: dark)" srcset="${image('dark')}"><img src="${image('light')}" width="100%" alt="The pigeon says: ${escape(pigeonFor(run).line)}"></picture></a>`
}

function table(run) {
  const browsers = [...new Set(run.tests.map(t => t.browser))].sort()
  const cell = tests => {
    const ran = tests.filter(t => t.status !== 'skipped')
    if (!ran.length) return tests.length ? '😴' : '–'
    const passed = ran.filter(t => t.status === 'passed').length
    return `${passed < ran.length ? '❌' : ran.some(isFlaky) ? '🥐' : '✅'} ${passed}/${ran.length}`
  }
  const row = cells => `| ${cells.join(' | ')} |`
  return [
    row(['', ...browsers.map(browserName)]),
    row([':--', ...browsers.map(() => ':-:')]),
    ...[...groupBy(run.tests, 'file')].sort(([a], [b]) => a.localeCompare(b))
      .map(([file, tests]) => row([`**${escape(suiteName(file))}**`, ...browsers.map(b => cell(tests.filter(t => t.browser === b)))])),
  ].join('\n')
}

// GitHub colours + lines green and - lines red. As in Playwright, green is what the test expected and
// red is what it got, but Playwright's own diffs have the signs the other way round.
function toDiff(error) {
  const start = error.search(/^- Expected/m)
  if (start === -1) return error.replace(/^Expected/gm, '+ Expected').replace(/^Received/gm, '- Received')
  return error.slice(0, start) + error.slice(start)
    .replace(/^[-+]/gm, sign => (sign === '-' ? '+' : '-'))
    .replace(/^([-+] (Expected|Received)) .*/gm, '$1')
}

// The fence has to be longer than any run of backticks inside it
function errorBlock(test) {
  const error = toDiff(errorMessage(test))
  const text = error.length > MAX_ERROR ? `${error.slice(0, MAX_ERROR)}…` : error
  const fence = '`'.repeat(Math.max(3, ...(text.match(/`+/g) ?? []).map(ticks => ticks.length + 1)))
  return `${fence}diff\n${text}\n${fence}`
}

function failure(run, siteUrl) {
  return (test, i) => {
    const url = siteUrl + testUrl(run, test)
    return [
      `<details${i === 0 ? ' open' : ''}>\n<summary>❌ <b>${escape(test.name)}</b> (${where(test)})</summary>`,
      errorBlock(test),
      test.screenshot && `<a href="${url}"><img src="${siteUrl}runs/${run.number}/${escape(test.screenshot)}" width="600" alt="Screenshot when the test failed"></a>`,
      button('🔎 See the steps', url),
      '</details>',
    ].filter(Boolean).join('\n\n')
  }
}

export function renderComment(run, siteUrl) {
  const failures = run.tests.filter(isFailed)
  const flaky = run.tests.filter(isFlaky)
  const count = status => run.tests.filter(t => t.status === status).length
  const results = [
    `🧪 **${count('passed')} of ${run.tests.length}** passed`,
    `⏱️ ${seconds(run.duration)}`,
    flaky.length && `🥐 ${flaky.length} flaky`,
    count('skipped') && `😴 ${count('skipped')} skipped`,
  ].filter(Boolean).join(' · ')

  return [
    banner(run, siteUrl),
    `### ${run.status === 'passed' ? '🎉' : '🚨'} ${headline(run)}`,
    results,
    run.tests.length > 0 && table(run),
    ...failures.slice(0, MAX_FAILURES).map(failure(run, siteUrl)),
    failures.length > MAX_FAILURES && `And ${plural(failures.length - MAX_FAILURES, 'more failure')} in the report.`,
    flaky.length && `> [!WARNING]\n> **🥐 ${plural(flaky.length, 'flaky test')}** failed, then passed on a retry:\n${flaky.map(t => `> - [${escape(t.name)}](${siteUrl}${testUrl(run, t)}) (${where(t)})`).join('\n')}`,
    [button('📋 Open the full report', `${siteUrl}runs/${run.number}/`), button('🗂️ All runs', siteUrl), button('🪵 Log', run.workflowUrl)].join(' '),
    `<sub>📮 Delivered by pigeon · Run ${run.number} on ${run.sha}</sub>`,
  ].filter(Boolean).join('\n\n')
}
