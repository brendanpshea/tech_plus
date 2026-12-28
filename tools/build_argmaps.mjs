// Draws cases/diagrams/*.argmap as SVG, using the renderer in the argument_maps repo.
// It also writes each map's text description into the case's fig-alt.
//   node tools/build_argmaps.mjs <path to an argument_maps checkout with npm ci done>
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(process.argv[2] ?? '../argument_maps');
const cases = join(dirname(fileURLToPath(import.meta.url)), '..', 'cases');
const dir = join(cases, 'diagrams');
const names = readdirSync(dir).filter((f) => f.endsWith('.argmap')).map((f) => f.slice(0, -7));
const input = Object.fromEntries(names.map((n) => [n, readFileSync(join(dir, `${n}.argmap`), 'utf8')]));

const tmp = mkdtempSync(join(tmpdir(), 'argmaps-'));
const script = join(tmp, 'draw.mts');
const from = (f) => JSON.stringify(pathToFileURL(join(repo, 'src/diagram', f)).href);
writeFileSync(script, `
import { parseArgmap } from ${from('parse.ts')};
import { renderDiagramSvg, describe } from ${from('svg.ts')};
const out = {};
for (const [name, src] of Object.entries(${JSON.stringify(input)})) {
  const { diagram, errors } = parseArgmap(src);
  if (errors.length) { console.error(name, errors); process.exit(1); }
  out[name] = { svg: renderDiagramSvg(diagram, { animate: false }), alt: describe(diagram) };
}
console.log(JSON.stringify(out));
`);
let out;
try {
  out = JSON.parse(execFileSync(join(repo, 'node_modules/.bin/tsx'), [script], { encoding: 'utf8', cwd: repo }));
} finally {
  rmSync(tmp, { recursive: true });
}
const pages = readdirSync(cases).filter((f) => /^cs.*\.qmd$/.test(f));
for (const [name, { svg, alt }] of Object.entries(out)) {
  writeFileSync(join(dir, `${name}.svg`), svg.trimEnd() + '\n');
  const clean = alt.replace(/"/g, "'").replace(/\s+/g, ' ').trim();
  let used = 0;
  for (const p of pages) {
    const text = readFileSync(join(cases, p), 'utf8');
    const next = text.replace(new RegExp(`(\\(diagrams/${name}\\.svg\\)\\{[^}]*?fig-alt=")(?:\\{\\{[A-Z_]+\\}\\}|[^"]*)(")`, 'g'),
      (_, a, b) => { used++; return a + clean + b; });
    if (next !== text) writeFileSync(join(cases, p), next);
  }
  console.log(`${name}: drawn, used in ${used} case${used === 1 ? '' : 's'}`);
}
