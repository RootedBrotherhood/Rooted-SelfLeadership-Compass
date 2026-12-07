import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

export function readDesignFile(relativePath) {
  return readFileSync(join(root, relativePath), 'utf8');
}
