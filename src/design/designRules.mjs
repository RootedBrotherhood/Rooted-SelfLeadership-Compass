import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const baselinePath = join(root, 'src/design/designBaseline.json');

const patterns = {
  'font-bold': /(?<![\w-])font-bold(?![\w-])/g,
  'font-semibold': /(?<![\w-])font-semibold(?![\w-])/g,
  uppercase: /(?<![\w-])uppercase(?![\w-])/g,
  tracking: /(?<![\w-])tracking-(?:wide|wider|widest)(?![\w-])/g,
  'small-text': /(?<![\w-])text-\[(?:9|10|11)px\]/g,
  'hex-color': /(?<![\w-])(?:bg|text|border|ring)-\[#/g,
};

const has = (text, pattern) => pattern.test(text);
const pill = /(?<![\w-])rounded-full(?![\w-])/;
const smallPadding = /(?<![\w-])px-(?:1|1\.5|2|2\.5)(?![\w.-])/;
const serif = /(?<![\w-])font-serif(?![\w-])/;
const smallSize = /(?<![\w-])text-(?:xs|sm|base|lg)(?![\w-])/;

export function countRules(source, filename = 'component.tsx') {
  const counts = Object.fromEntries(
    Object.entries(patterns).map(([name, pattern]) => [name, [...source.matchAll(pattern)].length]),
  );
  counts['small-pill'] = 0;
  counts['small-serif'] = 0;

  const file = ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  function visit(node) {
    if (ts.isJsxAttribute(node) && node.name.getText(file) === 'className' && node.initializer) {
      const value = node.initializer.getText(file);
      if (has(value, pill) && has(value, smallPadding)) counts['small-pill']++;
      if (has(value, serif) && has(value, smallSize)) counts['small-serif']++;
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  return counts;
}

function componentFiles(directory) {
  return readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      const path = join(directory, entry.name);
      return entry.isDirectory() ? componentFiles(path) : /\.(?:js|jsx|ts|tsx)$/.test(entry.name) ? [path] : [];
    });
}

export function collectRules() {
  const files = [join(root, 'src/App.tsx'), ...componentFiles(join(root, 'src/components'))].sort();
  return Object.fromEntries(files.flatMap((file) => {
    const counts = Object.fromEntries(Object.entries(countRules(readFileSync(file, 'utf8'), file))
      .filter(([, count]) => count > 0));
    return Object.keys(counts).length ? [[relative(root, file).replaceAll('\\', '/'), counts]] : [];
  }));
}

export function compareRules(current, baseline) {
  const increased = [];
  const decreased = [];
  for (const file of [...new Set([...Object.keys(current), ...Object.keys(baseline)])].sort()) {
    const rules = new Set([...Object.keys(current[file] || {}), ...Object.keys(baseline[file] || {})]);
    for (const rule of [...rules].sort()) {
      const actual = current[file]?.[rule] || 0;
      const previous = baseline[file]?.[rule] || 0;
      const message = `${file}: ${rule} ${previous} → ${actual}`;
      if (actual > previous) increased.push(message);
      if (actual < previous) decreased.push(message);
    }
  }
  return { increased, decreased };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeFileSync(baselinePath, `${JSON.stringify(collectRules(), null, 2)}\n`);
  console.log('Design-Baseline aktualisiert. Änderungen prüfen; Werte nicht erhöhen.');
}
