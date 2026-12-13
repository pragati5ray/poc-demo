const fs = require('node:fs');
const path = require('node:path');
const { spawnSync, execFileSync } = require('node:child_process');

const categories = ['positive', 'negative', 'edge'];
const nonempty = (value) => typeof value === 'string' && value.trim().length > 0;

function validateManifest(manifest, storyId) {
  const errors = [];
  if (!manifest || manifest.story !== storyId || !Array.isArray(manifest.cases) || !manifest.cases.length) {
    return [`${storyId}: expected matching story and a non-empty cases array`];
  }
  const seen = new Set();
  for (const item of manifest.cases) {
    if (!item || typeof item !== 'object') {
      errors.push(`${storyId}: invalid case`);
      continue;
    }
    if (typeof item.id !== 'string' || !new RegExp(`^${storyId}-[0-9]+$`).test(item.id) || seen.has(item.id)) {
      errors.push(`${storyId}: invalid or duplicate case ID ${String(item.id)}`);
    }
    seen.add(item.id);
    if (!categories.includes(item.category) || !nonempty(item.criterion) ||
        !nonempty(item.title) || !nonempty(item.expected) ||
        !Array.isArray(item.steps) || !item.steps.length || !item.steps.every(nonempty)) {
      errors.push(`${storyId}: incomplete case ${String(item.id)}`);
    }
  }
  for (const category of categories) {
    if (!manifest.cases.some((item) => item && item.category === category)) {
      errors.push(`${storyId}: missing ${category} cases`);
    }
  }
  return errors;
}

function storyIdsFromDiff(files) {
  const ids = new Set();
  for (const file of files) {
    const match = /^(?:requirements|test-cases)\/(US-\d+)(?:[-.]|$)/.exec(file);
    if (match) ids.add(match[1]);
  }
  return [...ids].sort();
}

function runCases(root, storyIds, outputDir) {
  fs.mkdirSync(path.join(outputDir, 'logs'), { recursive: true });
  const results = { stories: storyIds, errors: [], cases: [] };
  const deadline = Date.now() + 15 * 60 * 1000;
  if (!storyIds.length) results.errors.push('No changed story or test-case manifest found in the PR.');

  for (const storyId of storyIds) {
    const manifestPath = path.join(root, 'test-cases', `${storyId}.json`);
    let manifest;
    try {
      manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    } catch (error) {
      results.errors.push(`${storyId}: cannot read manifest: ${error.message}`);
      continue;
    }
    const errors = validateManifest(manifest, storyId);
    if (errors.length) {
      results.errors.push(...errors);
      continue;
    }

    for (const item of manifest.cases) {
      const script = path.join(root, 'test-cases', 'scripts', `${item.id}.js`);
      let status = 'blocked';
      let evidence;
      if (!fs.existsSync(script)) {
        evidence = `Missing script: test-cases/scripts/${item.id}.js\n`;
      } else if (Date.now() >= deadline) {
        evidence = 'Blocked: the 15-minute case execution budget was exhausted.\n';
      } else {
        const run = spawnSync(process.execPath, [script], {
          cwd: root,
          encoding: 'utf8',
          timeout: Math.max(1, Math.min(60000, deadline - Date.now())),
          maxBuffer: 1024 * 1024,
        });
        status = run.error ? 'blocked' : run.status === 0 ? 'pass' : 'fail';
        const missingOutput = status === 'pass' && !nonempty(run.stdout) && !nonempty(run.stderr);
        if (missingOutput) status = 'blocked';
        evidence = `Command: node test-cases/scripts/${item.id}.js\n` +
          `Exit code: ${run.status === null ? 'unavailable' : run.status}\n` +
          (run.error ? `Execution error: ${run.error.message}\n` : '') +
          (missingOutput ? 'Blocked: the script produced no evidence output.\n' : '') +
          `\nstdout:\n${run.stdout || ''}\nstderr:\n${run.stderr || ''}`;
      }
      fs.writeFileSync(path.join(outputDir, 'logs', `${item.id}.log`), evidence);
      results.cases.push({ ...item, status, evidence: `logs/${item.id}.log` });
    }
  }
  fs.writeFileSync(path.join(outputDir, 'cases.json'), JSON.stringify(results, null, 2) + '\n');
  const lines = ['# Scripted case results', ''];
  for (const error of results.errors) lines.push(`- BLOCKED: ${error}`);
  for (const item of results.cases) {
    lines.push(
      `- ${item.id}: ${item.status.toUpperCase()} (${item.category}) - ${item.title}`,
      `  - Criterion: ${item.criterion}`,
      `  - Expected: ${item.expected}`,
      `  - Evidence: ${item.evidence}`
    );
  }
  fs.writeFileSync(path.join(outputDir, 'cases.md'), lines.join('\n') + '\n');
  return results;
}

function finishReport(outputDir, explorationPath, headSha, explorationSucceeded = true) {
  const cases = JSON.parse(fs.readFileSync(path.join(outputDir, 'cases.json'), 'utf8'));
  let exploration;
  try {
    exploration = JSON.parse(fs.readFileSync(explorationPath, 'utf8'));
    if (!exploration || !['pass', 'fail', 'blocked'].includes(exploration.status) ||
        !nonempty(exploration.summary) || !Array.isArray(exploration.observations) ||
        !exploration.observations.length || !exploration.observations.every(
          (item) => item && nonempty(item.action) && nonempty(item.result) && nonempty(item.evidence)
        )) {
      throw new Error('Invalid exploration status, summary, or observations');
    }
  } catch (error) {
    exploration = { status: 'blocked', summary: error.message, observations: [] };
  }
  if (!explorationSucceeded) {
    exploration.status = 'blocked';
    exploration.summary = `Exploratory agent failed or did not complete. ${exploration.summary}`;
  }
  const passed = cases.errors.length === 0 && cases.cases.length > 0 &&
    cases.cases.every((item) => item.status === 'pass') && exploration.status === 'pass';
  const lines = [
    '# Story test and exploration report', '',
    `Commit: ${headSha}`, `Overall: ${passed ? 'PASS' : 'FAIL / BLOCKED'}`, '',
    fs.readFileSync(path.join(outputDir, 'cases.md'), 'utf8'), '',
    '## Exploratory testing', '', `Status: ${exploration.status.toUpperCase()}`,
    '', exploration.summary, '',
  ];
  for (const item of exploration.observations) {
    lines.push(`- Action: ${item.action}`, `  - Result: ${item.result}`, `  - Evidence: ${item.evidence}`);
  }
  fs.writeFileSync(path.join(outputDir, 'exploration.json'), JSON.stringify(exploration, null, 2) + '\n');
  fs.writeFileSync(path.join(outputDir, 'report.md'), lines.join('\n') + '\n');
  return passed;
}

function main() {
  const [command, root, outputDir, argument] = process.argv.slice(2);
  if (command === 'run') {
    const files = execFileSync('git', ['diff', '--name-only', '--no-renames', `origin/${argument}...HEAD`, '--',
      'requirements/', 'test-cases/'], { cwd: root, encoding: 'utf8' }).split(/\r?\n/);
    runCases(root, storyIdsFromDiff(files), outputDir);
  } else if (command === 'report') {
    if (!finishReport(outputDir, path.join(root, 'test-results', 'exploration.json'), argument,
      process.env.EXPLORE_STATUS === 'success')) {
      process.exitCode = 1;
    }
  } else {
    throw new Error('Usage: story-cases.js run|report ROOT OUTPUT BASE_BRANCH|HEAD_SHA');
  }
}

if (require.main === module) main();
module.exports = { validateManifest, storyIdsFromDiff, runCases, finishReport };
