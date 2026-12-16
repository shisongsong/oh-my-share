import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOL_LIST } from '../src/handlers/tools-content.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const data = JSON.parse(fs.readFileSync(path.join(root, 'docs/tool-ideas.json'), 'utf8'));
const args = process.argv.slice(2);
const limitIndex = args.indexOf('--limit');
const limit = limitIndex >= 0 ? Math.max(1, Number(args[limitIndex + 1]) || 3) : 3;
const asJson = args.includes('--json');

function scoreIdea(idea) {
  const weights = data.scoring.weights;
  const total = Object.entries(weights).reduce((sum, [key, weight]) => sum + (Number(idea.scores?.[key]) || 0) * weight, 0);
  return Math.round(total * 20);
}

const shipped = TOOL_LIST.map((tool) => tool.slug);
const ideas = data.ideas.map((idea) => ({ ...idea, score: scoreIdea(idea), live: shipped.includes(idea.slug) }));
const ready = ideas.filter((idea) => idea.status === 'researched').sort((a, b) => b.score - a.score);
const readyAboveBar = ready.filter((idea) => idea.score >= 75);
const picks = readyAboveBar.slice(0, limit);
const recentShips = ideas.filter((idea) => idea.status === 'shipped').sort((a, b) => (b.shipped || '').localeCompare(a.shipped || ''));

if (asJson) {
  console.log(JSON.stringify({ date: new Date().toISOString().slice(0, 10), shipped: shipped.length, picks, readyCount: ready.length }, null, 2));
  process.exit(0);
}

console.log(`\nTool daily — ${new Date().toISOString().slice(0, 10)}`);
console.log(`Live tools: ${shipped.length} (${shipped.join(', ')})`);
console.log(`Idea library: ${ideas.length} entries · ${ready.length} ready (researched) · ${ideas.filter((idea) => idea.status === 'backlog').length} backlog`);
console.log('\nRecently shipped:');
for (const idea of recentShips.slice(0, 6)) console.log(`  ${idea.shipped || '—'}  ${idea.id}  ${idea.title}  [${idea.score}]`);
console.log('\nToday\'s picks from the researched backlog:');
if (!picks.length) {
  console.log('  No researched ideas at/above the 75 bar. Do research and add evidence/design to docs/tool-ideas.json before building.');
} else {
  picks.forEach((idea, index) => {
    console.log(`  ${index + 1}. [${idea.score}] ${idea.id} ${idea.title} (${idea.slug})`);
    console.log(`     Pain: ${idea.painPoints?.[0] || '—'}`);
    console.log(`     Next: ${idea.nextStep || idea.solution?.[0] || '—'}`);
    console.log(`     Metrics: ${(idea.metrics || []).join(', ')}`);
  });
}
console.log('\nAfter shipping: update docs/tool-ideas.json, add metrics events, run npm run tools:metrics, and schedule D+3/D+7/D+30 review.\n');
