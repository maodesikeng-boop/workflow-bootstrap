#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIN_SKILL_LINES = 80;
const MAX_SKILL_LINES = 180;

function parseArgs(argv) {
  let root = DEFAULT_ROOT;
  let extraDenyPath = null;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--root' && argv[i + 1]) {
      root = path.resolve(argv[i + 1]);
      i += 1;
    } else if (argv[i] === '--extra-deny' && argv[i + 1]) {
      extraDenyPath = path.resolve(argv[i + 1]);
      i += 1;
    }
  }
  return { root, extraDenyPath };
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) return null;
  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    fields[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, '');
  }
  return { fields, body: content.slice(match[0].length) };
}

const ANTI_DILUTION_CHECKS = [
  {
    id: 'domain-research',
    label: 'Domain & ecosystem research when gaps exist',
    patterns: [/domain/i, /research/i, /gaps?/i],
  },
  {
    id: 'pillar-1-plan-standard',
    label: 'Pillar 1: plan-standard document, >=2 approaches, pre-implementation failing baseline',
    patterns: [
      /`plan-standard`/,
      /two\b[\s\S]{0,40}distinct approaches/i,
      /pre-implementation baseline/i,
      /forbid deleting or weakening/i,
      /human-escalation boundary/i,
    ],
  },
  {
    id: 'pillar-2-review-md',
    label: 'Pillar 2: REVIEW.md, baseline/trunk read, Trigger/Check/Seen in, [Important]',
    patterns: [
      /`REVIEW\.md`/,
      /baseline\/trunk/i,
      /pre-review sanity/i,
      /`Trigger`/,
      /`Check`/,
      /`Seen in`/,
      /`\[Important\]`/,
      /read-only/i,
    ],
  },
  {
    id: 'pillar-3-daily-retro-ladder',
    label: 'Pillar 3: runnable daily retrospective + 3-tier escalation ladder + stale rule pruning',
    patterns: [
      /daily retrospective/i,
      /schedulable or one-command/i,
      /Automated check/i,
      /Workflow gate/i,
      /prunes?[\s\S]{0,30}stale rules/i,
    ],
  },
  {
    id: 'pillar-4-real-test-env',
    label: 'Pillar 4: isolated local smoke built & run now + external plan-standard + isolation guard',
    patterns: [
      /Real Test Environment/i,
      /minimal isolated local smoke/i,
      /external environments via `plan-standard`/i,
      /production or personal state/i,
      /disagrees with a mock/i,
    ],
  },
  {
    id: 'pillar-5-parallel-review',
    label: 'Pillar 5: parallel static + real-environment review, wait for both tracks, bounded rounds',
    patterns: [
      /Parallel Static Review \+ Real-Environment Review/i,
      /two independent review tracks in parallel/i,
      /Wait for both tracks before fixing/i,
      /round cap/i,
    ],
  },
  {
    id: 'pillar-6-acceptance-closure',
    label: 'Pillar 6: full acceptance closure, dynamic evidence, honest not verified, cleanup',
    patterns: [
      /Full Acceptance Closure/i,
      /three-part acceptance scenario/i,
      /never a single static snapshot/i,
      /`not verified`/,
      /hard gates/i,
      /delete superseded/i,
    ],
  },
];

const HARDCODING_CHECKS = [
  {
    category: 'toolchain-command',
    pattern: /\b(?:pnpm|npm|yarn|bun|npx|vitest|jest|mocha|pytest|unittest|cargo|go test|maven|gradle|pip|poetry|uv|playwright|puppeteer|cypress|selenium|docker|kubernetes|sqlite|postgres|mysql|redis)\b/gi,
  },
  {
    category: 'vcs-hosting-platform',
    pattern: /\b(?:origin\/main|origin\/master|git push origin|git show origin|gh pr|gh run|github|gitlab|bitbucket)\b/gi,
  },
  {
    category: 'host-rule-filename',
    pattern: /\b(?:AGENTS\.md|CLAUDE\.md|GEMINI\.md|copilot-instructions\.md)\b|\.cursorrules\b/g,
  },
  {
    category: 'os-shell-scheduler',
    pattern: /<<['"]?EOF['"]?|\$SHELL\b|(?<![A-Za-z0-9_])\/tmp(?:\/|\b)|\b(?:bash|zsh|powershell|launchd|systemd|crontab|schtasks)\b/gi,
  },
  {
    category: 'ai-model-or-vendor',
    pattern: /\b(?:claude|codex|gpt|openai|anthropic|gemini|opus|sonnet|cursor|opencode|windsurf|kimi|deepseek|antigravity|copilot)\b/gi,
  },
  {
    category: 'host-specific-threshold-or-sandbox',
    pattern: /\b(?:300\s+workers|30,000|50,000|00:00|TokenUsage|cacheRead|bwrap|sandbox-exec)\b/gi,
  },
];

const PRIVACY_CHECKS = [
  { category: 'private-home-path', pattern: /(?:\/Users\/|\/home\/|[A-Za-z]:\\Users\\)[A-Za-z0-9._-]+/g },
  { category: 'real-email', pattern: /\b[A-Za-z0-9._%+-]+@(?!example\.(?:com|org|net)\b)[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
  { category: 'internal-tracking-id', pattern: /(?:任务图|卡)\s*#\d+|\bWorker\s*#\d+/gi },
];

function collectPublicFiles(root) {
  const candidates = ['SKILL.md', 'README.md', 'README.zh-CN.md', 'LICENSE'];
  const files = [];
  for (const rel of candidates) {
    const full = path.join(root, rel);
    if (fs.existsSync(full)) files.push({ rel, full });
  }
  const scriptsDir = path.join(root, 'scripts');
  if (fs.existsSync(scriptsDir)) {
    for (const entry of fs.readdirSync(scriptsDir)) {
      const full = path.join(scriptsDir, entry);
      if (fs.statSync(full).isFile()) {
        files.push({ rel: path.posix.join('scripts', entry), full });
      }
    }
  }
  return files;
}

function loadExtraDenyPatterns(extraDenyPath) {
  if (!extraDenyPath) return [];
  const raw = JSON.parse(fs.readFileSync(extraDenyPath, 'utf8'));
  return raw.map((item) => ({
    category: item.category || 'extra-deny',
    pattern: new RegExp(item.pattern, item.flags || 'gi'),
  }));
}

function runChecks(root, extraDenyPath) {
  const errors = [];
  const skillPath = path.join(root, 'SKILL.md');

  if (!fs.existsSync(skillPath)) {
    return { errors: [`Missing required file: ${skillPath}`], stats: {} };
  }

  const skillContent = fs.readFileSync(skillPath, 'utf8');
  const lines = skillContent.trimEnd().split(/\r?\n/);
  const lineCount = lines.length;

  const parsed = parseFrontmatter(skillContent);
  if (!parsed) {
    errors.push('SKILL.md: missing valid YAML frontmatter delimited by ---');
  } else {
    const { name, description } = parsed.fields;
    if (!name || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
      errors.push(`SKILL.md: invalid frontmatter "name": ${JSON.stringify(name)}`);
    }
    if (!description || description.length < 20) {
      errors.push('SKILL.md: frontmatter "description" is missing or too short');
    }
    if (parsed.fields['disable-model-invocation'] !== 'true') {
      errors.push('SKILL.md: frontmatter must set "disable-model-invocation: true"');
    }
  }

  if (lineCount < MIN_SKILL_LINES || lineCount > MAX_SKILL_LINES) {
    errors.push(
      `SKILL.md: line count ${lineCount} outside allowed range [${MIN_SKILL_LINES}, ${MAX_SKILL_LINES}]`,
    );
  }

  const skillBody = parsed ? parsed.body : skillContent;

  for (const check of ANTI_DILUTION_CHECKS) {
    const missing = check.patterns.filter((re) => !re.test(skillBody));
    if (missing.length > 0) {
      errors.push(`SKILL.md [anti-dilution/${check.id}]: missing required anchor(s) for ${check.label}`);
    }
  }

  for (const check of HARDCODING_CHECKS) {
    const matches = [...skillContent.matchAll(check.pattern)].map((m) => m[0]);
    if (matches.length > 0) {
      errors.push(
        `SKILL.md [anti-hardcoding/${check.category}]: forbidden hardcoded token(s): ${[...new Set(matches)].join(', ')}`,
      );
    }
  }

  const extraChecks = loadExtraDenyPatterns(extraDenyPath);
  const publicFiles = collectPublicFiles(root);
  const privacyRules = [...PRIVACY_CHECKS, ...extraChecks];

  for (const { rel, full } of publicFiles) {
    const content = fs.readFileSync(full, 'utf8');
    for (const check of privacyRules) {
      const matches = [...content.matchAll(check.pattern)].map((m) => m[0]);
      if (matches.length > 0) {
        errors.push(
          `${rel} [privacy-and-leak/${check.category}]: forbidden match(es): ${[...new Set(matches)].join(', ')}`,
        );
      }
    }
  }

  return {
    errors,
    stats: {
      lineCount,
      antiDilutionAnchors: ANTI_DILUTION_CHECKS.length,
      hardcodingCategories: HARDCODING_CHECKS.length,
      publicFilesScanned: publicFiles.length,
    },
  };
}

const { root, extraDenyPath } = parseArgs(process.argv.slice(2));
const { errors, stats } = runChecks(root, extraDenyPath);

if (errors.length > 0) {
  console.error(`FAIL (${errors.length} issue(s)):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `PASS: SKILL.md=${stats.lineCount} lines, ${stats.antiDilutionAnchors}/${stats.antiDilutionAnchors} anti-dilution anchors, ` +
    `${stats.hardcodingCategories} anti-hardcoding categories clean, ${stats.publicFilesScanned} public files scanned.`,
);
