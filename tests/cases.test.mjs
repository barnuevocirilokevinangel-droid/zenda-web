import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { test } from 'node:test';
import { CASES, casePreview } from '../src/config/cases.js';

test('Las capturas originales y sus vistas WebP coinciden con los nombres exactos de public/casos', async () => {
  // Comparar las cadenas también detecta diferencias de mayúsculas en Windows.
  const files = await readdir(new URL('../public/casos/', import.meta.url), { withFileTypes: true });
  const paths = new Set(files.filter((file) => file.isFile()).map((file) => '/casos/' + file.name));

  for (const { gallery } of CASES) {
    for (const { src } of gallery) {
      const preview = casePreview(src);
      assert.notEqual(src, preview, 'Extensión de captura no reconocida en ' + src);
      assert.ok(paths.has(src), 'Falta el original ' + src);
      assert.ok(paths.has(preview), 'Falta la vista previa ' + preview);
    }
  }
});
