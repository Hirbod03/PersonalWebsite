# PersonalWebsite

My personal site: who I am, where I've worked, what I build, and a way to get in touch.

Live at **[hirbod.site](https://hirbod.site)**

## What's on it

- **Hero**: an intro, resume download and social links, plus an interactive test runner. Press the button to run a small "suite" (sometimes with a flaky test) while the dot field behind it reacts to your cursor.
- **Experience**: roles, dates and what I did in each.
- **Projects**: a featured project (SomeView, an app that teaches iOS components) with a screen from it to take apart, plus two more highlights and a link to the rest of my GitHub.
- **Skills**: languages, testing tools, and web tooling.
- **Contact**: write a letter and a pigeon flies it off. Under the feathers it is still a form, handled by [Netlify Forms](https://docs.netlify.com/manage/forms/setup/).
- **Footer**: one line, with a "How it's built" section for anyone curious. It covers the site's structure, loading and publishing, then a list of checks. The checks are real: they measure the page in the visitor's browser and show `main`'s latest test results. [hirbod.site/#built](https://hirbod.site/#built) opens it directly.
- **Light and dark themes**, matching the device until you pick one, then saved per browser.
- **[/pitchviz](https://hirbod.site/pitchviz)**: compare football pitches (and other sports) to scale, see exactly where they differ, and share the comparison as a link. It has its own title and image in link previews.
- **A 404 page** for any other address, written like a failed test run.

## Built with

- React 18 and Vite
- CSS Modules with shared design tokens (`src/App.css`)
- A canvas for the hero's dot field; no UI or animation libraries
- ESLint
- Playwright for the tests, with Allure reports

## Getting started

```bash
git clone https://github.com/Hirbod03/PersonalWebsite.git
cd PersonalWebsite
pnpm install
pnpm dev        # http://localhost:5173
```

Other scripts: `pnpm build` (production build to `dist/`), `pnpm preview` (serve that build) and `pnpm lint`.

## Tests

```bash
pnpm exec playwright install chromium webkit   # first time only
pnpm test
```

The Playwright suite in `tests/` runs against the production build in Chromium and WebKit (the engine behind Safari). It covers the layout from 320 to 1280px wide, the nav links, themes, accessibility (with [axe](https://github.com/dequelabs/axe-core)), social cards, resume download, the hero's test runner, the footer's checks, the contact form, PitchViz, link previews, and what happens when a file fails to load. GitHub Actions runs it on every pull request and every push to `main`.

There, Chromium gets one machine and WebKit, which is slower, two. They start from Playwright's own image, which already has the browsers. When you update `@playwright/test`, change the image's version in `.github/workflows/tests.yml` to match.

`pnpm test:report` runs the tests and opens an [Allure](https://allurereport.org) report of them.

### Test dashboard

Every run on GitHub publishes its report to **[hirbod03.github.io/PersonalWebsite](https://hirbod03.github.io/PersonalWebsite/)**, and the pull request links to it as "Test report". The pull request also gets a comment from the pigeon, with the results, any failed or flaky tests and the link. Each new run updates it. The dashboard shows `main`'s latest results and the last 30 runs. Each test has its steps, timings and history; a failed one also has its error, a screenshot, and a video and trace of the retry.

`scripts/publish-report.js` builds the dashboard on the `gh-pages` branch, along with the `latest.json` that the site's footer reads. Don't edit that branch by hand, as each run replaces it. `scripts/comment.js` writes the comment, and `scripts/pigeon.js` draws its banner and holds the pigeon's lines.

## Showing and hiding sections

Set `enabled` to `true` or `false` for any section in `src/sections.config.js`. That removes it from the page and the navbar.

## Contact form

Netlify finds the form in `public/__forms.html` when it deploys, so the field names there have to match `src/sections/Contact/Contact.jsx`. Two settings live in Netlify, not in this repo: form detection has to be on (then redeploy), and an email notification has to be set up for submissions. Every message is also kept under Forms in Netlify. If an expected one isn't there, check its spam list.

## Project layout

```
src/
  App.jsx, App.css      page layout and design tokens
  sections.config.js    turns each section on or off
  common/               theme context, plus helpers for loading, titles and links to sections
  sections/             one folder per section (Hero, Experience, Projects, Skills, Contact, Footer, …)
  pages/                the /pitchviz page and the 404 page
tests/                  Playwright tests
scripts/                publishes the test dashboard
public/                 static files served as-is (favicon, link preview images, project screenshots, Netlify's redirects)
vite.config.js          builds the site, and gives /pitchviz its own HTML for link previews
```
