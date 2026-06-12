// Renders a Markdown coverage table into the GitHub Actions job summary.
// Falls back to stdout when run locally (outside CI). Safe to run anytime after
// `npm run test:coverage` has produced coverage/coverage-summary.json.
const fs = require('fs')
const path = require('path')

const summaryPath = path.join(process.cwd(), 'coverage', 'coverage-summary.json')
if (!fs.existsSync(summaryPath)) {
  console.error('No coverage summary found at', summaryPath, '- run "npm run test:coverage" first.')
  process.exit(0)
}

const { total } = JSON.parse(fs.readFileSync(summaryPath, 'utf8'))
const row = (name, m) => `| ${name} | ${m.pct}% | ${m.covered}/${m.total} |`
const md = [
  '### 🧪 Test coverage',
  '',
  '_Scoped to the unit-tested core modules (see `jest.config.js`)._',
  '',
  '| Metric | Coverage | Covered / Total |',
  '| --- | --- | --- |',
  row('Statements', total.statements),
  row('Branches', total.branches),
  row('Functions', total.functions),
  row('Lines', total.lines),
  '',
].join('\n')

const out = process.env.GITHUB_STEP_SUMMARY
if (out) {
  fs.appendFileSync(out, md + '\n')
} else {
  console.log(md)
}
