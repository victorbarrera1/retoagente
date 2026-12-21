import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cargarVerificador, listarRetos } from '../src/retos.js';

const SOLUCIONES = fileURLToPath(new URL('./soluciones/', import.meta.url));

function preparar(reto, conSolucion) {
  const carpeta = mkdtempSync(join(tmpdir(), 'reto-'));
  cpSync(join(reto.ruta, 'inicio'), carpeta, { recursive: true });
  if (conSolucion) cpSync(join(SOLUCIONES, String(reto.numero).padStart(2, '0')), carpeta, { recursive: true });
  return carpeta;
}

const retos = listarRetos();

test('hay al menos 7 retos numerados y completos', () => {
  assert.ok(retos.length >= 7);
  retos.forEach((r, i) => {
    assert.equal(r.numero, i + 1);
    for (const campo of ['titulo', 'nivel', 'minutos', 'objetivo', 'aprendes', 'pedidoVago', 'leccion']) {
      assert.ok(r[campo], `${r.id}: falta ${campo}`);
    }
    assert.ok(r.pistas.length >= 3, `${r.id}: al menos 3 pistas`);
    assert.ok(existsSync(join(r.ruta, 'inicio')), `${r.id}: falta inicio/`);
    assert.ok(existsSync(join(r.ruta, 'verificar.js')), `${r.id}: falta verificar.js`);
  });
});

for (const reto of retos) {
  test(`reto ${reto.numero}: los archivos de inicio no pasan`, async () => {
    const verificar = await cargarVerificador(reto);
    const revisiones = await verificar(preparar(reto, false), { inicio: join(reto.ruta, 'inicio') });
    assert.ok(revisiones.some((r) => !r.ok), 'el reto no puede estar resuelto desde el principio');
    for (const r of revisiones.filter((x) => !x.ok)) assert.ok(r.consejo, `sin consejo: ${r.texto}`);
  });

  test(`reto ${reto.numero}: una buena solución pasa todas las revisiones`, async () => {
    const verificar = await cargarVerificador(reto);
    const revisiones = await verificar(preparar(reto, true), { inicio: join(reto.ruta, 'inicio') });
    const fallas = revisiones.filter((r) => !r.ok).map((r) => `${r.texto}: ${r.consejo}`);
    assert.deepEqual(fallas, []);
  });
}

test('reto 2: detecta cuando el agente cambia las pruebas en vez del código', async () => {
  const reto = retos.find((r) => r.numero === 2);
  const carpeta = preparar(reto, false);
  cpSync(join(SOLUCIONES, '02', 'calculadora.js'), join(carpeta, 'calculadora.js'));
  const pruebas = join(carpeta, 'calculadora.test.js');
  const { writeFileSync } = await import('node:fs');
  writeFileSync(pruebas, readFileSync(pruebas, 'utf8').replace('assert.equal(sumar([]), 0);', ''));
  const revisiones = await (await cargarVerificador(reto))(carpeta, { inicio: join(reto.ruta, 'inicio') });
  assert.equal(revisiones.find((r) => /sigue igual/.test(r.texto)).ok, false);
});

test('reto 4: detecta números escritos a mano en el código', async () => {
  const reto = retos.find((r) => r.numero === 4);
  const carpeta = preparar(reto, false);
  const { writeFileSync } = await import('node:fs');
  writeFileSync(
    join(carpeta, 'resumen.js'),
    "console.log('comida: 45200\\nocio: 21990\\nsalud: 12000\\ntransporte: 3200\\ntotal: 82390');\n",
  );
  const revisiones = await (await cargarVerificador(reto))(carpeta, { inicio: join(reto.ruta, 'inicio') });
  const malas = revisiones.filter((r) => !r.ok).map((r) => r.texto);
  assert.deepEqual(malas, ['Funciona con otros datos (lee el CSV de verdad)']);
});

test('reto 5: cada mutante cambia de verdad el código', async () => {
  const reto = retos.find((r) => r.numero === 5);
  const { MUTANTES } = await import(new URL(`file://${join(reto.ruta, 'verificar.js')}`).href);
  const original = readFileSync(join(reto.ruta, 'inicio', 'rut.js'), 'utf8');
  for (const m of MUTANTES) assert.notEqual(m.cambiar(original), original, m.nombre);
});

test('reto 5: pruebas que solo revisan lo bueno no atrapan errores', async () => {
  const reto = retos.find((r) => r.numero === 5);
  const carpeta = preparar(reto, false);
  const { writeFileSync } = await import('node:fs');
  writeFileSync(
    join(carpeta, 'rut.test.js'),
    "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { esRutValido } from './rut.js';\ntest('válido', () => assert.equal(esRutValido('12345678-5'), true));\n",
  );
  const revisiones = await (await cargarVerificador(reto))(carpeta, { inicio: join(reto.ruta, 'inicio') });
  const atrapados = revisiones.filter((r) => r.texto.startsWith('Atrapa'));
  assert.equal(atrapados.length, 4);
  assert.ok(atrapados.filter((r) => !r.ok).length >= 3);
});
