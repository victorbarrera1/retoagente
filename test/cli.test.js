import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BIN = fileURLToPath(new URL('../bin/retoagente.js', import.meta.url));
const SOLUCIONES = fileURLToPath(new URL('./soluciones/', import.meta.url));

function entorno() {
  const base = mkdtempSync(join(tmpdir(), 'retoagente-cli-'));
  const progreso = join(base, 'progreso.json');
  const correr = (args, cwd = base) => {
    const r = spawnSync(process.execPath, [BIN, ...args], {
      cwd,
      encoding: 'utf8',
      env: { ...process.env, NO_COLOR: '1', RETOAGENTE_PROGRESO: progreso },
    });
    return { codigo: r.status, salida: r.stdout + r.stderr };
  };
  return { base, correr };
}

test('ayuda, versión y comando desconocido', () => {
  const { correr } = entorno();
  assert.match(correr(['--ayuda']).salida, /retoagente empezar N/);
  assert.match(correr(['--version']).salida, /^\d+\.\d+\.\d+/);
  assert.equal(correr(['bailar']).codigo, 1);
});

test('la lista empieza sin retos completados', () => {
  const { correr } = entorno();
  const r = correr([]);
  assert.match(r.salida, /0\/7 completados/);
  assert.match(r.salida, /retoagente empezar 1/);
});

test('un reto de principio a fin: empezar, fallar, pista, resolver y completar', () => {
  const { base, correr } = entorno();
  const empezado = correr(['empezar', '1']);
  assert.equal(empezado.codigo, 0);
  const carpeta = join(base, 'reto-01-primera-pagina');
  assert.ok(existsSync(join(carpeta, 'RETO.md')));
  assert.equal(correr(['empezar', '1']).codigo, 1, 'no pisa una carpeta existente');

  const fallido = correr(['verificar'], carpeta);
  assert.equal(fallido.codigo, 1);
  assert.match(fallido.salida, /✗ Existe index\.html/);
  assert.match(fallido.salida, /intento 1/);

  assert.match(correr(['pista'], carpeta).salida, /Pista 1 de 3/);
  assert.match(correr(['pista'], carpeta).salida, /Pista 2 de 3/);

  cpSync(join(SOLUCIONES, '01'), carpeta, { recursive: true });
  const logrado = correr(['verificar'], carpeta);
  assert.equal(logrado.codigo, 0, logrado.salida);
  assert.match(logrado.salida, /Reto completado en 2 intentos/);
  assert.match(logrado.salida, /Lo que aprendiste:/);
  assert.match(correr([]).salida, /1\/7 completados[\s\S]*✓\s+1\./);
});

test('verificar fuera de un reto explica qué hacer', () => {
  const { correr } = entorno();
  const r = correr(['verificar']);
  assert.equal(r.codigo, 1);
  assert.match(r.salida, /no es un reto/);
  assert.equal(correr(['empezar', '99']).codigo, 1);
});
