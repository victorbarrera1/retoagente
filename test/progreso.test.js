import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { leerProgreso, marcarCompletado } from '../src/progreso.js';

test('guarda los retos completados y no pisa la primera fecha', () => {
  process.env.RETOAGENTE_PROGRESO = join(mkdtempSync(join(tmpdir(), 'progreso-')), 'p.json');
  assert.deepEqual(leerProgreso(), { completados: {} });
  marcarCompletado('01-primera-pagina', 2);
  const primera = leerProgreso().completados['01-primera-pagina'];
  assert.equal(primera.intentos, 2);
  marcarCompletado('01-primera-pagina', 5);
  assert.deepEqual(leerProgreso().completados['01-primera-pagina'], primera);
});

test('un archivo de progreso dañado no rompe nada', () => {
  const ruta = join(mkdtempSync(join(tmpdir(), 'progreso-')), 'p.json');
  writeFileSync(ruta, '{esto no es json');
  process.env.RETOAGENTE_PROGRESO = ruta;
  assert.deepEqual(leerProgreso(), { completados: {} });
});
