import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agendar, listar } from '../src/agenda.js';

test('agenda y ordena citas', () => {
  agendar('Ana', 600, 30);
  agendar('Luis', 540, 30);
  assert.deepEqual(
    listar().map((c) => c.nombre),
    ['Luis', 'Ana'],
  );
});

test('no deja agendar dos citas que chocan', () => {
  assert.throws(() => agendar('Pía', 610, 30), /ya está tomado/);
});
