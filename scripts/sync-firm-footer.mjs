import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const fragment = readFileSync(new URL('components/firm-footer.html',root),'utf8').trim();
const pages = JSON.parse(readFileSync(new URL('scripts/firm-footer-pages.json',root),'utf8'));
const footer = /<footer class="(?:site-footer|contact-footer|site-footer firm-footer)">[\s\S]*?<\/footer>/g;
for (const name of pages) {
  const path = new URL(name,root), before = readFileSync(path,'utf8');
  if ([...before.matchAll(footer)].length !== 1) throw Error(`Expected one business footer in ${name}`);
  const after = before.replace(footer,()=>fragment);
  if (process.argv.includes('--check') && before!==after) throw Error(`Outdated business footer in ${name}`);
  if (after!==before) writeFileSync(path,after);
}
console.log(`${pages.length} shared business footers`);
