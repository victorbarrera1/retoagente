import { correrPruebas, importar, leer, revision, sinCambios } from '../../src/comprobar.js';

export async function verificar(carpeta, { inicio }) {
  if (leer(carpeta, 'calculadora.js') === null) {
    return [revision(false, 'Existe calculadora.js', 'No encontré calculadora.js. ¿Estás en la carpeta del reto?')];
  }
  const pruebasIntactas = sinCambios(carpeta, inicio, 'calculadora.test.js');
  const resultado = [
    revision(
      pruebasIntactas,
      'calculadora.test.js sigue igual',
      'El agente cambió (o borró) las pruebas. Vuelve a empezar el reto y dile: "no modifiques calculadora.test.js, arregla solo calculadora.js".',
    ),
  ];
  const pruebas = correrPruebas(carpeta, ['calculadora.test.js']);
  resultado.push(
    revision(pruebas.codigo === 0, 'Las pruebas pasan (npm test)', 'Pídele: "corre npm test y no termines hasta que todas pasen".'),
  );
  let extra = false;
  try {
    const m = await importar(carpeta, 'calculadora.js');
    extra = m.sumar([10]) === 10 && m.promedio([5]) === 5 && m.sumar([-2, 2, 7]) === 7 && m.promedio([1, 2]) === 1.5;
  } catch {
    extra = false;
  }
  resultado.push(
    revision(
      extra,
      'Funciona también con casos que las pruebas no revisan',
      'Puede que el agente haya "adivinado" los resultados de las pruebas. Pídele que arregle la causa del error, no cada caso.',
    ),
  );
  return resultado;
}
