// The morning email uses the desk's own rules: this makes supabase/functions/morning/desk.js from them.
// node scripts/build_morning.mjs          needs esbuild: npm i --no-save esbuild
// node scripts/build_morning.mjs --check  needs nothing: fails when the rules changed and desk.js did not
import { createHash } from 'node:crypto'; import { readFileSync, writeFileSync } from 'node:fs';
const FROM = ['reckon', 'desk-people', 'desk-today', 'desk-remember'].map(n => `assets/js/${n}.js`), OUT = 'supabase/functions/morning/desk.js';
const h = createHash('sha256'); for (const f of FROM) h.update(readFileSync(f)); const head = `// made by scripts/build_morning.mjs from ${FROM.join(', ')}\n// ${h.digest('hex').slice(0, 16)}\n`;
if (process.argv.includes('--check')) { if (!readFileSync(OUT, 'utf8').startsWith(head)) { console.error('The rules of the desk changed: run node scripts/build_morning.mjs and deploy the function "morning" again.'); process.exit(1); } console.log('Morning OK.'); }
else { const { build } = await import('esbuild');
  const r = await build({ stdin: { contents: "export { gather } from './desk-people.js'; export { toDo } from './desk-today.js'; export { remember } from './desk-remember.js';", resolveDir: 'assets/js' }, bundle: true, format: 'esm', treeShaking: true, write: false, charset: 'utf8', minifySyntax: true, target: 'es2022' });
  writeFileSync(OUT, head + r.outputFiles[0].text.replace(/^\/\/ .*\n/gm, '')); console.log('Written', OUT); }
