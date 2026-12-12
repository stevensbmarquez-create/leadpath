// Revisa que cada resumen de /content tenga el formato correcto.
// Uso: npm run check-content
import { readdirSync, readFileSync } from 'node:fs';

const CATS = ['liderazgo', 'productividad', 'comunicacion', 'persuasion', 'finanzas', 'habitos', 'seguridad'];
const NEEDS_DEFENSE = new Set(['psicologia-oscura', 'las-48-leyes-del-poder', 'persuasion-y-poder', 'influencia']);
const words = (s) => s.trim().split(/\s+/).length;
let errors = 0, total = 0;
const err = (f, m) => { errors++; console.log(`✗ ${f}: ${m}`); };

for (const f of readdirSync('content').filter((x) => x.endsWith('.json')).sort()) {
  total++;
  const b = JSON.parse(readFileSync(`content/${f}`, 'utf8'));
  if (`${b.id}.json` !== f) err(f, 'el id no coincide con el nombre del archivo');
  for (const k of ['title', 'author', 'description', 'quote']) if (!b[k]) err(f, `falta ${k}`);
  if (!CATS.includes(b.category)) err(f, `categoría inválida ${b.category}`);
  if (!(b.minutes > 0)) err(f, 'faltan minutos');
  if (!(b.ideas?.length >= 5 && b.ideas.length <= 7)) err(f, `tiene ${b.ideas?.length} ideas (deben ser 5–7)`);
  if (!(b.apply?.length >= 3)) err(f, 'cómo aplicarlo necesita al menos 3 pasos');
  const counts = b.ideas.map((i) => words(i.text));
  b.ideas.forEach((i, n) => {
    const w = counts[n];
    if (w < 150 || w > 250) err(f, `idea ${n + 1} tiene ${w} palabras`);
    if (NEEDS_DEFENSE.has(b.id) && !i.defense) err(f, `idea ${n + 1} sin "cómo detectarlo y defenderte"`);
  });
  console.log(`  ${f.padEnd(50)} ${b.ideas.length} ideas · ${counts.join('/')} palabras`);
}
console.log(errors ? `\n${errors} problema(s) en ${total} resúmenes` : `\n✓ ${total} resúmenes correctos`);
process.exit(errors ? 1 : 0);
