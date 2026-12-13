const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { validateManifest, storyIdsFromDiff, runCases, finishReport } = require('./story-cases');

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'story-cases-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const scripts = path.join(root, 'test-cases', 'scripts');
  const output = path.join(root, 'output');
  fs.mkdirSync(scripts, { recursive: true });
  const manifest = {
    story: 'US-001',
    cases: ['positive', 'negative', 'edge'].map((category, index) => ({
      id: `US-001-00${index + 1}`,
      category,
      criterion: 'AC-1',
      title: `${category} case`,
      steps: ['Exercise the app'],
      expected: 'Expected response',
    })),
  };
  fs.writeFileSync(path.join(root, 'test-cases', 'US-001.json'), JSON.stringify(manifest));
  return { root, scripts, output, manifest };
}

test('discovers changed stories and rejects duplicate or incomplete cases', (t) => {
  const { manifest } = fixture(t);
  assert.deepEqual(storyIdsFromDiff([
    'requirements/US-001-rbac.md', 'test-cases/US-001.json',
    'test-cases/US-002.json', 'test-cases/scripts/US-003-001.js',
  ]), ['US-001', 'US-002']);
  manifest.cases[1].id = manifest.cases[0].id;
  manifest.cases[2].expected = '';
  assert.match(validateManifest(manifest, 'US-001').join('\n'), /duplicate/);
  assert.match(validateManifest(manifest, 'US-001').join('\n'), /incomplete/);
  manifest.cases.pop();
  assert.match(validateManifest(manifest, 'US-001').join('\n'), /missing edge/);
});

test('runs all cases and records failed and missing scripts as evidence', (t) => {
  const { root, scripts, output } = fixture(t);
  fs.writeFileSync(path.join(scripts, 'US-001-001.js'), "console.log('observed success');\n");
  fs.writeFileSync(path.join(scripts, 'US-001-002.js'), "console.error('observed failure'); process.exitCode = 1;\n");
  const results = runCases(root, ['US-001'], output);
  assert.deepEqual(results.cases.map((item) => item.status), ['pass', 'fail', 'blocked']);
  assert.match(fs.readFileSync(path.join(output, 'logs', 'US-001-001.log'), 'utf8'), /observed success/);
  assert.match(fs.readFileSync(path.join(output, 'logs', 'US-001-002.log'), 'utf8'), /observed failure/);
  assert.match(fs.readFileSync(path.join(output, 'logs', 'US-001-003.log'), 'utf8'), /Missing script/);
  const exploration = path.join(root, 'exploration.json');
  fs.writeFileSync(exploration, JSON.stringify({
    status: 'pass', summary: 'Explored', observations: [{ action: 'Opened page', result: 'Loaded', evidence: 'HTTP 200' }],
  }));
  assert.equal(finishReport(output, exploration, 'head-sha'), false);
});

test('passes only with every case passing and a complete exploratory report', (t) => {
  const { root, scripts, output, manifest } = fixture(t);
  for (const item of manifest.cases) {
    fs.writeFileSync(path.join(scripts, `${item.id}.js`), "console.log('verified');\n");
  }
  runCases(root, ['US-001'], output);
  const exploration = path.join(root, 'exploration.json');
  fs.writeFileSync(exploration, JSON.stringify({
    status: 'pass', summary: 'Explored', observations: [{ action: 'Opened page', result: 'Loaded', evidence: 'HTTP 200' }],
  }));
  assert.equal(finishReport(output, exploration, 'head-sha'), true);
  assert.match(fs.readFileSync(path.join(output, 'report.md'), 'utf8'), /Commit: head-sha/);
  assert.equal(finishReport(output, exploration, 'head-sha', false), false);
  assert.match(fs.readFileSync(path.join(output, 'report.md'), 'utf8'), /agent failed or did not complete/);
  fs.writeFileSync(exploration, JSON.stringify({
    status: 'pass', summary: 'Explored', observations: [{ action: 'Opened page', result: 'Loaded', evidence: '' }],
  }));
  assert.equal(finishReport(output, exploration, 'head-sha'), false);
  assert.match(fs.readFileSync(path.join(output, 'report.md'), 'utf8'), /BLOCKED/);
});

test('blocks a missing story manifest and still processes other stories', (t) => {
  const { root, scripts, output, manifest } = fixture(t);
  for (const item of manifest.cases) {
    fs.writeFileSync(path.join(scripts, `${item.id}.js`), '');
  }
  const results = runCases(root, ['US-002', 'US-001'], output);
  assert.match(results.errors.join('\n'), /US-002: cannot read manifest/);
  assert.equal(results.cases.length, 3);
  assert.ok(results.cases.every((item) => item.status === 'blocked'));
  assert.match(fs.readFileSync(path.join(output, 'logs', 'US-001-001.log'), 'utf8'), /no evidence output/);
  assert.match(runCases(root, [], output).errors[0], /No changed story/);
});

test('workflow CLI discovers PR stories and generates a consolidated report', (t) => {
  const { root, scripts, output, manifest } = fixture(t);
  const git = (...args) => execFileSync('git', args, { cwd: root, stdio: 'pipe' });
  git('init', '-q');
  git('config', 'user.name', 'Test');
  git('config', 'user.email', 'test@example.invalid');
  fs.writeFileSync(path.join(root, 'baseline.txt'), 'base');
  git('add', 'baseline.txt');
  git('commit', '-qm', 'base');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  for (const item of manifest.cases) {
    fs.writeFileSync(path.join(scripts, `${item.id}.js`), "console.log('observed');\n");
  }
  git('add', 'test-cases');
  git('commit', '-qm', 'story cases');
  const runner = path.join(__dirname, 'story-cases.js');
  execFileSync(process.execPath, [runner, 'run', root, output, 'main']);
  fs.mkdirSync(path.join(root, 'test-results'));
  fs.writeFileSync(path.join(root, 'test-results', 'exploration.json'), JSON.stringify({
    status: 'pass', summary: 'Explored', observations: [{ action: 'Opened page', result: 'Loaded', evidence: 'HTTP 200' }],
  }));
  execFileSync(process.execPath, [runner, 'report', root, output, 'head-sha'], {
    env: { ...process.env, EXPLORE_STATUS: 'success' },
  });
  const report = fs.readFileSync(path.join(output, 'report.md'), 'utf8');
  assert.match(report, /Overall: PASS/);
  assert.match(report, /US-001-003: PASS/);
  assert.match(report, /Evidence: HTTP 200/);
});
