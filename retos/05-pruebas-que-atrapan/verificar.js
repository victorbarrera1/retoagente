import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { conCopia, correrPruebas, leer, revision, sinCambios } from '../../src/comprobar.js';

// Cada mutante rompe rut.js de una forma distinta.
export const MUTANTES = [
  {
    nombre: 'Dice que todo es válido',
    consejo: 'Pide pruebas con textos que deben dar false, como "hola" o "12345678-0".',
    cambiar: () => 'export function esRutValido() {\n  return true;\n}\n',
  },
  {
    nombre: 'Se equivoca con la K',
    consejo: 'Pide una prueba con un RUT válido que termine en K.',
    cambiar: (t) => t.replace("resto === 10 ? 'K'", "resto === 10 ? '0'"),
  },
  {
    nombre: 'No revisa el dígito verificador',
    consejo: 'Pide una prueba con un RUT de formato correcto pero dígito verificador equivocado.',
    cambiar: (t) => t.replace('return dv === esperado;', 'return esperado.length > 0;'),
  },
  {
    nombre: 'No acepta puntos',
    consejo: 'Pide una prueba con un RUT válido escrito con puntos y guion, como 12.345.678-5.',
    cambiar: (t) => t.replace('rut.replace(/[.\\-\\s]/g', 'rut.replace(/[\\-\\s]/g'),
  },
];

export async function verificar(carpeta, { inicio }) {
  if (leer(carpeta, 'rut.test.js') === null) {
    return [revision(false, 'Existe rut.test.js', 'Dile el nombre exacto: rut.test.js, usando node:test.')];
  }
  const original = readFileSync(join(inicio, 'rut.js'), 'utf8');
  const resultado = [
    revision(true, 'Existe rut.test.js'),
    revision(
      sinCambios(carpeta, inicio, 'rut.js'),
      'rut.js sigue igual',
      'El agente cambió rut.js. Dile: "no modifiques rut.js, solo escribe las pruebas".',
    ),
  ];
  const conOriginal = conCopia(carpeta, { 'rut.js': original }, (copia) => correrPruebas(copia, ['rut.test.js']));
  const pasan = conOriginal.codigo === 0 && /# pass [1-9]/.test(conOriginal.salida);
  resultado.push(revision(pasan, 'Las pruebas pasan con el rut.js correcto', 'Pídele que corra node --test rut.test.js y arregle las pruebas que fallan.'));
  if (!pasan) return resultado;
  for (const mutante of MUTANTES) {
    const roto = mutante.cambiar(original);
    const r = conCopia(carpeta, { 'rut.js': roto }, (copia) => correrPruebas(copia, ['rut.test.js']));
    resultado.push(revision(r.codigo !== 0, `Atrapa el error: ${mutante.nombre}`, mutante.consejo));
  }
  return resultado;
}
