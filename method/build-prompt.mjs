// Builds api/_method.js (for the server) and gwt-app/src/method.generated.ts (for
// the app) from the locked card, the prompt template and the baseline.
//
//   node method/build-prompt.mjs          writes both files
//   node method/build-prompt.mjs --check  exits 1 if either file is out of date
//
// The card file is the locked card, byte for byte. Nothing here edits it. The
// template pulls card lines in by number, so the prompt cannot drift from the card
// without this script or the template changing. The baseline goes into the prompt
// and the app from baseline.json alone, so the two cannot disagree.

import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const CARD_FILE = 'card-2027Q1-JanMar-v2_2_1.md';
const CARD_SHA256_PREFIX = 'ffeab577';
// The card's period. The app's own wording is built from these, not typed by hand.
const WINDOW = { start: '2027-01-01', end: '2027-03-31', label: 'Jan 1 – Mar 31, 2027', quarter: 'Q1' };
const OUT = join(here, '..', 'api', '_method.js');
const APP_OUT = join(here, '..', 'gwt-app', 'src', 'method.generated.ts');

const cardRaw = readFileSync(join(here, CARD_FILE));
const sha = createHash('sha256').update(cardRaw).digest('hex');
if (!sha.startsWith(CARD_SHA256_PREFIX)) {
  throw new Error(`${CARD_FILE} has sha256 ${sha.slice(0, 8)}; expected ${CARD_SHA256_PREFIX}. The card file has changed.`);
}
const card = cardRaw.toString('utf8').split('\n');

function cardLines(from, to) {
  if (from < 1 || to > card.length || from > to) throw new Error(`Bad card range ${from}-${to}.`);
  return card.slice(from - 1, to);
}

function find(prefix) {
  const line = card.find(l => l.startsWith(prefix));
  if (line === undefined) throw new Error(`Card line starting "${prefix}" not found.`);
  return line.slice(prefix.length).trim();
}

const baseline = JSON.parse(readFileSync(join(here, 'baseline.json'), 'utf8'));
const DOMAIN_LABELS = {
  regulatory: 'D1 Regulatory & Legal',
  technical: 'D2 Technical Embedding',
  capability: 'D3 Capability & Deployment',
  democratic: 'D4 Democratic Institutional Capacity',
  industry: 'D5 Industry Structure',
};
const baselineTokens = {
  BASELINE_SOURCES: baseline.sources.join(', '),
  BASELINE_PERIOD: baseline.period,
  BASELINE_AS_STATED: baseline.as_stated,
  BASELINE_CLOCKS: `  Clocks: embedding ${baseline.clocks.embedding.position}, ${baseline.clocks.embedding.rate}; `
    + `institutional erosion ${baseline.clocks.erosion.position}, ${baseline.clocks.erosion.rate}; `
    + `interaction ${baseline.clocks.interaction}`,
  BASELINE_DOMAINS: Object.entries(DOMAIN_LABELS)
    .map(([id, label]) => `  ${label}: ${baseline.domains[id].status} | Trend: ${baseline.domains[id].trend.toLowerCase()}`)
    .join('\n'),
};

const template = readFileSync(join(here, 'prompt-template.txt'), 'utf8').replace(/\n$/, '').split('\n');
const promptLines = [];
const cardLinesUsed = [];
for (const line of template) {
  const m = line.match(/^\{\{CARD (\d+)-(\d+)\}\}$/);
  if (!m) {
    const filled = line.replace(/\{\{(BASELINE_[A-Z_]+)\}\}/g, (_, name) => {
      if (!(name in baselineTokens)) throw new Error(`Unknown template token ${name}.`);
      return baselineTokens[name];
    });
    promptLines.push(...filled.split('\n'));
    continue;
  }
  const from = Number(m[1]);
  const to = Number(m[2]);
  promptLines.push(...cardLines(from, to));
  cardLinesUsed.push([from, to]);
}
const systemPrompt = promptLines.join('\n');

const card_ = {
  id: find('Card ID:'),
  file: CARD_FILE,
  sha256_prefix: CARD_SHA256_PREFIX,
  window: WINDOW,
  lines_used: cardLinesUsed,
};
if (!find('Governs:').startsWith(WINDOW.label)) throw new Error('The card\'s "Governs" line does not match the window in this script.');

const out = `// GENERATED FILE. Do not edit by hand.
// Built by method/build-prompt.mjs from method/${CARD_FILE} (sha256 prefix
// ${CARD_SHA256_PREFIX}), method/prompt-template.txt and method/baseline.json.
// To change it, change those files and run: node method/build-prompt.mjs

export const CARD = ${JSON.stringify(card_, null, 2)};

export const BASELINE = ${JSON.stringify(baseline, null, 2)};

export const SYSTEM_PROMPT = ${JSON.stringify(systemPrompt)};
`;

// The app shows the baseline before any run, so it needs the same record the
// server uses. It gets the card's identity and the baseline, not the prompt.
const appOut = `// GENERATED FILE. Do not edit by hand.
// Built by method/build-prompt.mjs from method/${CARD_FILE} (sha256 prefix
// ${CARD_SHA256_PREFIX}) and method/baseline.json.
// To change it, change those files and run: node method/build-prompt.mjs

export const CARD = ${JSON.stringify(card_, null, 2)} as const;

export const BASELINE = ${JSON.stringify(baseline, null, 2)} as const;
`;

const outputs = [
  { path: OUT, name: 'api/_method.js', content: out },
  { path: APP_OUT, name: 'gwt-app/src/method.generated.ts', content: appOut },
];

if (process.argv.includes('--check')) {
  let stale = false;
  for (const o of outputs) {
    let current = '';
    try { current = readFileSync(o.path, 'utf8'); } catch { /* missing counts as out of date */ }
    if (current !== o.content) {
      console.error(`${o.name} is out of date. Run: node method/build-prompt.mjs`);
      stale = true;
    } else {
      console.log(`${o.name} is up to date.`);
    }
  }
  if (stale) process.exit(1);
} else {
  for (const o of outputs) writeFileSync(o.path, o.content);
  console.log(`Wrote api/_method.js and gwt-app/src/method.generated.ts: prompt ${promptLines.length} lines, ${systemPrompt.length} characters.`);
}
