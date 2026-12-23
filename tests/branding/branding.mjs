/* No third-party product name may appear as our own branding in the product.
   Allowed: package references, "using" lines, namespaces of the dependency, and the notices file.
   node tests/branding/branding.mjs [--self-test] */
import { listFiles, readFile } from '../lib/source-files.mjs';

const NAMES = /\b(Serenity|Serene|StartSharp|Amazon|Shopify|Carbon)\b/;
const CHECKED = /^(src|examples|docs)\/.*\.(cs|cshtml|razor|ts|tsx|js|mjs|css|html|json|md|svg|resx|csproj)$/;
/* A dependency is named by its technical name: Serenity.Data, @serenity-is/corelib, a PackageReference and so on. */
const TECHNICAL = [/\busing\s+(static\s+)?Serenity[\w.]*;/g, /\bSerenity\.[A-Z][\w.]*/g, /@serenity-is\/[\w./-]+/g, /<Package(Reference|Version)[^>]*>/g, /\bnamespace\s+Serenity[\w.]*/g];
/* A sentence in the documentation that explains a dependency carries this mark in the same line. */
const NOTE = /dependency-note/;

export const findBranding = text =>
  text.split('\n').flatMap((line, i) => {
    if (NOTE.test(line)) return [];
    const rest = TECHNICAL.reduce((s, r) => s.replace(r, ''), line);
    return NAMES.test(rest) ? [`${i + 1}: ${line.trim().slice(0, 140)}`] : [];
  });

if (process.argv.includes('--self-test')) {
  const good = findBranding('<h1>Welcome to Serenity</h1>').length === 1 && findBranding('using Serenity.Data;').length === 0;
  console.log(good ? 'branding, self-test: the planted name was found' : 'FAIL branding self-test');
  process.exit(good ? 0 : 1);
}
let failed = 0;
const checked = listFiles().filter(f => CHECKED.test(f));
for (const f of checked) for (const hit of findBranding(readFile(f))) { failed++; console.error(`FAIL ${f}:${hit}`); }
console.log(`branding: ${checked.length} files, ${failed} failed`);
process.exit(failed ? 1 : 0);
