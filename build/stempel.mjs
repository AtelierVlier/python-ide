// Zet in index.html achter elk lib/-script een versiecode (?v=) die van de inhoud
// afhangt. Na een wijziging laadt de browser dan zeker de nieuwe versie, ook als hij
// de oude nog in de cache heeft (GitHub Pages: max-age=600). Gebruik: npm run stempel
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const indexPath = join(root, "index.html");
let html = readFileSync(indexPath, "utf8");
let n = 0;
html = html.replace(/(<script src=")(lib\/[^"?]+)(?:\?v=[^"]*)?(")/g, (_, a, file, b) => {
  const hash = createHash("sha256").update(readFileSync(join(root, file))).digest("hex").slice(0, 10);
  n++;
  return `${a}${file}?v=${hash}${b}`;
});
writeFileSync(indexPath, html);
console.log(`stempel: ${n} scripts in index.html`);
