import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { funciones } from '../retos/06-ordena-sin-romper/verificar.js';

test('encuentra funciones declaradas, flechas y expresiones', () => {
  const codigo = [
    'export function uno(a) {',
    '  return a;',
    '}',
    'const dos = (x) => {',
    '  const y = x * 2;',
    '  return y;',
    '};',
    'const tres = x => x + 1;',
    'let cuatro = function () {',
    '  return 4;',
    '};',
  ].join('\n');
  assert.deepEqual(funciones(codigo), [
    { nombre: 'uno', lineas: 3 },
    { nombre: 'dos', lineas: 4 },
    { nombre: 'tres', lineas: 1 },
    { nombre: 'cuatro', lineas: 3 },
  ]);
});

test('la boleta original es una sola función larga', () => {
  const ruta = fileURLToPath(new URL('../retos/06-ordena-sin-romper/inicio/boleta.js', import.meta.url));
  const lista = funciones(readFileSync(ruta, 'utf8')).filter((f) => f.lineas > 1);
  assert.equal(lista.length, 1);
  assert.ok(lista[0].lineas > 25);
});
