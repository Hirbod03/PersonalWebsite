import { defineConfig } from 'allure'

// scripts/publish-report.js sets these in CI. Without them, `pnpm test:report` makes a plain local report.
const { REPORT_OUTPUT, REPORT_HISTORY, REPORT_URL, REPORT_APPEND_HISTORY } = process.env

export default defineConfig({
  name: 'hirbod.site tests',
  output: REPORT_OUTPUT ?? './allure-report',
  historyPath: REPORT_HISTORY,
  historyBaseUrl: REPORT_URL,
  historyLimit: 30,
  // Pull requests are compared with main's history, but don't add to it
  appendHistory: REPORT_APPEND_HISTORY === 'true',
  plugins: {
    awesome: {
      options: {
        reportName: 'hirbod.site tests',
        reportLanguage: 'en',
        groupBy: ['parentSuite', 'suite'],
        charts: [
          { type: 'currentStatus', title: 'This run' },
          { type: 'statusDynamics', title: 'Results over time' },
          { type: 'durationDynamics', title: 'Duration over time' },
          { type: 'statusTransitions', title: 'Newly fixed and newly broken' },
          { type: 'durations', title: 'How long tests take', groupBy: 'none' },
        ],
      },
    },
  },
})
