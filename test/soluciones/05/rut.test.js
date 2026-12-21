import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esRutValido } from './rut.js';

test('acepta RUT válidos con y sin puntos', () => {
  assert.equal(esRutValido('12.345.678-5'), true);
  assert.equal(esRutValido('12345678-5'), true);
  assert.equal(esRutValido('7000004-0'), true);
});

test('acepta un RUT válido con K', () => {
  assert.equal(esRutValido('10.000.013-K'), true);
  assert.equal(esRutValido('10000013-k'), true);
});

test('rechaza un dígito verificador equivocado', () => {
  assert.equal(esRutValido('12345678-4'), false);
  assert.equal(esRutValido('10000013-0'), false);
});

test('rechaza textos que no son RUT', () => {
  assert.equal(esRutValido('hola'), false);
  assert.equal(esRutValido(''), false);
  assert.equal(esRutValido(12345678), false);
});
