import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generarBoleta } from './boleta.js';

const ITEMS = [
  { nombre: 'Pan amasado', precio: 1500, cantidad: 4 },
  { nombre: 'Queso mantecoso laminado', precio: 8990, cantidad: 1 },
  { nombre: 'Café', precio: 4990, cantidad: 2 },
];

test('boleta de un cliente frecuente', () => {
  assert.equal(
    generarBoleta(ITEMS, { nombre: 'Vale', frecuente: true }),
    [
      'BOLETA',
      'Cliente: Vale',
      '------------------------------',
      'Pan amasado    x4       $6.000',
      'Queso manteco. x1       $8.990',
      'Café           x2       $9.980',
      '------------------------------',
      'Subtotal               $24.970',
      'Descuento              -$1.249',
      'IVA incluido            $3.787',
      'TOTAL                  $23.721',
      '------------------------------',
      'Gracias por su compra',
    ].join('\n'),
  );
});

test('compra grande sin nombre', () => {
  const texto = generarBoleta([{ nombre: 'Parrilla', precio: 60000, cantidad: 1 }]);
  assert.match(texto, /^Cliente: Sin nombre$/m);
  assert.match(texto, /^Descuento\s+-\$2\.000$/m);
  assert.match(texto, /^TOTAL\s+\$58\.000$/m);
});
