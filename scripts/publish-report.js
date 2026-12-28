// Turns allure-results into a report and publishes it to the gh-pages branch, which GitHub Pages
// serves. The branch holds:
//   index.html      the dashboard
//   latest.json     main's latest result, which the site's footer shows
//   runs/<number>/  one report per run, plus run.json with the details the dashboard shows
//   no-report-*.svg the pull request comment's banner when a run has no report
//   history.jsonl   main's past results, for the report's history and trend charts
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { appendFileSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { bannerPath, renderComment } from './comment.js'
import { renderDashboard } from './dashboard.js'
import { NO_REPORT, pigeonFor, renderPigeon } from './pigeon.js'

const BRANCH = 'gh-pages'
const KEEP_RUNS = 30
const ATTEMPTS = 5

const env = process.env
const repoUrl = `${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}`
const [owner, repo] = env.GITHUB_REPOSITORY.split('/')
const siteUrl = `https://${owner.toLowerCase()}.github.io/${repo}/`
const runNumber = Number(env.GITHUB_RUN_NUMBER)
const reportUrl = `${siteUrl}runs/${runNumber}/`

const event = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8'))
const pr = event.pull_request
const isMain = !pr && env.GITHUB_REF === 'refs/heads/main'
const sha = pr?.head.sha ?? env.GITHUB_SHA

const run = (command, args, options) => execFileSync(command, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], ...options }).trim()
const readJson = path => JSON.parse(readFileSync(path, 'utf8'))

// Everything the dashboard needs to know about this run
function describeRun(reportDir) {
  const summary = readJson(join(reportDir, 'summary.json'))
  const resultsDir = join(reportDir, 'data/test-results')
  const tests = readdirSync(resultsDir)
    .map(file => readJson(join(resultsDir, file)))
    .filter(result => !result.isRetry)
    .sort((a, b) => a.order - b.order)
    .map(result => {
      const label = name => result.labels.find(l => l.name === name)?.value
      const screenshot = result.attachments.find(({ link }) => link.contentType?.startsWith('image/'))?.link
      return {
        id: result.id,
        name: result.name,
        file: label('suite'),
        browser: label('parentSuite'),
        status: result.status,
        duration: result.duration,
        retries: result.retriesCount ?? 0,
        error: result.error?.message,
        screenshot: screenshot && `data/attachments/${screenshot.id}${screenshot.ext}`,
      }
    })
  return {
    number: runNumber,
    attempt: Number(env.GITHUB_RUN_ATTEMPT ?? 1),
    status: env.TEST_RESULT === 'success' ? 'passed' : 'failed',
    main: isMain,
    title: pr?.title ?? event.head_commit?.message.split('\n')[0] ?? env.GITHUB_REF_NAME,
    branch: env.GITHUB_HEAD_REF || env.GITHUB_REF_NAME,
    pr: pr?.number,
    sha,
    finishedAt: new Date(summary.createdAt).toISOString(),
    duration: summary.duration,
    workflowUrl: `${repoUrl}/actions/runs/${env.GITHUB_RUN_ID}`,
    tests,
  }
}

function publish() {
  const site = mkdtempSync(join(tmpdir(), 'report-site-'))
  const git = (...args) => run('git', ['-C', site, ...args])
  try {
    // Start from the published site, or from nothing the first time
    const published = run('git', ['ls-remote', 'origin', `refs/heads/${BRANCH}`]).split('\t')[0]
    run('git', ['worktree', 'add', '--quiet', '--detach', '--no-checkout', site, 'HEAD'])
    git('read-tree', '--empty')
    if (published) {
      run('git', ['fetch', '--quiet', '--depth=1', 'origin', published])
      git('read-tree', '-u', '--reset', published)
    }

    const reportDir = join(site, 'runs', String(runNumber))
    rmSync(reportDir, { recursive: true, force: true }) // left by an earlier attempt at the same run
    run('pnpm', ['exec', 'allure', 'generate', resolve('allure-results')], {
      env: {
        ...env,
        REPORT_OUTPUT: reportDir,
        REPORT_HISTORY: join(site, 'history.jsonl'),
        REPORT_URL: reportUrl,
        REPORT_APPEND_HISTORY: String(isMain),
      },
    })
    const current = describeRun(reportDir)
    writeFileSync(join(reportDir, 'run.json'), JSON.stringify(current))
    for (const theme of ['light', 'dark']) {
      if (pr) writeFileSync(join(site, bannerPath(current, theme)), renderPigeon(pigeonFor(current), theme))
      // For the comment in tests.yml, when a run has no report to show
      writeFileSync(join(site, `no-report-${theme}.svg`), renderPigeon(NO_REPORT, theme))
    }

    const runs = readdirSync(join(site, 'runs'))
      .map(name => join(site, 'runs', name, 'run.json'))
      .filter(path => existsSync(path))
      .map(readJson)
      .sort((a, b) => b.number - a.number)
    // The dashboard leads with main, so its latest report stays however old it is
    const latestMain = runs.find(r => r.main)
    const kept = runs.filter((r, i) => i < KEEP_RUNS || r === latestMain)
    for (const old of runs.filter(r => !kept.includes(r))) {
      rmSync(join(site, 'runs', String(old.number)), { recursive: true })
    }
    writeFileSync(join(site, 'index.html'), renderDashboard(kept, repoUrl))
    if (latestMain) {
      const { status, tests } = latestMain
      const passed = tests.filter(t => t.status === 'passed').length
      writeFileSync(join(site, 'latest.json'), JSON.stringify({ status, passed, total: tests.length }))
    }
    writeFileSync(join(site, '.nojekyll'), '') // serve the files as they are

    // A single commit with no parent, so that deleted reports don't pile up in the branch's history
    git('add', '--all', '--force')
    const commit = git(
      '-c', 'user.name=github-actions[bot]', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com',
      'commit-tree', git('write-tree'), '-m', `Test report for run ${runNumber} [skip netlify]`,
    )
    // Refused if another run published in the meantime
    run('git', ['push', '--quiet', `--force-with-lease=refs/heads/${BRANCH}:${published}`, 'origin', `${commit}:refs/heads/${BRANCH}`])
    return { current, commit }
  } finally {
    run('git', ['worktree', 'remove', '--force', site])
  }
}

function publishWithRetries() {
  for (let attempt = 1; ; attempt++) {
    try {
      return publish()
    } catch (error) {
      if (attempt === ATTEMPTS) throw error
      console.log(`Attempt ${attempt} failed, starting again from the latest site: ${error.message}`)
    }
  }
}

const { current, commit } = publishWithRetries()
const { tests, status, duration } = current
const passed = tests.filter(t => t.status === 'passed').length
const description = `${passed} of ${tests.length} passed in ${Math.round(duration / 1000)}s`
console.log(`${description}\n${reportUrl}`)

if (env.GITHUB_OUTPUT) {
  appendFileSync(env.GITHUB_OUTPUT, `url=${reportUrl}\ndescription=${description}\nsha=${sha}\nstate=${status === 'passed' ? 'success' : 'failure'}\npages-commit=${commit}\n`)
  // It has many lines, so it needs a delimiter that can't appear in it
  const end = randomUUID()
  if (pr) appendFileSync(env.GITHUB_OUTPUT, `comment<<${end}\n${renderComment(current, siteUrl)}\n${end}\n`)
}
if (env.GITHUB_STEP_SUMMARY) {
  appendFileSync(env.GITHUB_STEP_SUMMARY, `### ${description}\n\n[Open the report](${reportUrl}) · [All runs](${siteUrl})\n`)
}
