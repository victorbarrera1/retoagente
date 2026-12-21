import { test } from 'node:test';
import assert from 'node:assert/strict';
import { promedio, sumar } from './calculadora.js';

test('suma todos los números', () => {
  assert.equal(sumar([1, 2, 3]), 6);
  assert.equal(sumar([]), 0);
});

test('calcula el promedio', () => {
  assert.equal(promedio([2, 4, 6]), 4);
  assert.equal(promedio([]), 0);
});
