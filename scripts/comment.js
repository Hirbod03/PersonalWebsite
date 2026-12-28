// The comment a run leaves on its pull request: the result, what failed or was flaky, and the report.
import { BROWSERS, errorMessage, headline, isFailed, plural, seconds, suiteName, testUrl } from './dashboard.js'

// GitHub refuses comments over 65,536 characters
const MAX_FAILURES = 10
const MAX_ERROR = 1000

// The pigeon from the contact section delivers the results. Each run gets the next line.
const PIGEON = {
  passed: [
    'Coo. (That one meant “ship it”.)',
    'Clean sheet. The pigeon was in goal today. 🧤',
    'The pigeon pecked at everything and nothing fell off.',
    'All good. The pigeon would like to be paid in bread. 🍞',
  ],
  flaky: [
    'It passed, but the pigeon saw that wobble. 👀',
    'Coo? (That one meant “are you sure about that test?”)',
  ],
  failed: [
    'Coo. (That one meant “not yet”.)',
    'The pigeon has some notes. 📝',
    'VAR has had a look. No goal. 📺',
    'Some feathers were ruffled. 🪶',
  ],
}

const escape = text => String(text).replace(/[&<>\\`*_~[\]|]/g, c => `&#${c.charCodeAt(0)};`)

// The fence has to be longer than any run of backticks inside it
function codeBlock(text) {
  const fence = '`'.repeat(Math.max(3, ...(text.match(/`+/g) ?? []).map(ticks => ticks.length + 1)))
  return `${fence}\n${text}\n${fence}`
}

const where = test => `${escape(suiteName(test.file))} · ${escape(BROWSERS[test.browser] ?? test.browser)}`

function failure(run, siteUrl) {
  return test => {
    const error = errorMessage(test)
    return `<details>
<summary>❌ <b>${escape(test.name)}</b> (${where(test)})</summary>

${codeBlock(error.length > MAX_ERROR ? `${error.slice(0, MAX_ERROR)}…` : error)}

[See the steps${test.screenshot ? ', screenshot and trace' : ''}](${siteUrl}${testUrl(run, test)})
</details>`
  }
}

export function renderComment(run, siteUrl) {
  const failures = run.tests.filter(isFailed)
  const flaky = run.tests.filter(t => t.status === 'passed' && t.retries)
  const count = status => run.tests.filter(t => t.status === status).length
  const lines = PIGEON[run.status === 'passed' && flaky.length ? 'flaky' : run.status]
  const results = [
    `🧪 ${count('passed')} of ${run.tests.length} passed`,
    `⏱️ ${seconds(run.duration)}`,
    flaky.length && `🥐 ${flaky.length} flaky`,
    count('skipped') && `😴 ${count('skipped')} skipped`,
  ].filter(Boolean).join(' · ')

  return [
    `### ${run.status === 'passed' ? '🎉' : '🚨'} ${headline(run)}`,
    `> 🐦 ${lines[run.number % lines.length]}`,
    results,
    `**[📋 Open the full report](${siteUrl}runs/${run.number}/)** · [🗂️ All runs](${siteUrl}) · [🪵 Log](${run.workflowUrl})`,
    ...failures.slice(0, MAX_FAILURES).map(failure(run, siteUrl)),
    failures.length > MAX_FAILURES && `And ${plural(failures.length - MAX_FAILURES, 'more failure')} in the report.`,
    flaky.length && `**🥐 Flaky** (failed, then passed on a retry)\n${flaky.map(t => `- [${escape(t.name)}](${siteUrl}${testUrl(run, t)}) (${where(t)})`).join('\n')}`,
    `<sub>📮 Delivered by pigeon · Run ${run.number} on ${run.sha}</sub>`,
  ].filter(Boolean).join('\n\n')
}
