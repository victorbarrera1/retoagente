import { conCopia, ejecutarNode, leer, revision } from '../../src/comprobar.js';

export function totales(csv) {
  const porCategoria = new Map();
  const [, ...filas] = csv.trim().split(/\r?\n/);
  for (const fila of filas) {
    const [, categoria, monto] = fila.split(',');
    porCategoria.set(categoria.trim(), (porCategoria.get(categoria.trim()) || 0) + Number(monto));
  }
  return [...porCategoria.entries()].sort((a, b) => b[1] - a[1]);
}

/** Lee "categoria: 1.234" de la salida, aceptando $, puntos o comas como separador de miles. */
export function leerSalida(texto) {
  const lineas = [];
  for (const linea of texto.split(/\r?\n/)) {
    const m = linea.match(/^\s*([A-Za-zÁÉÍÓÚáéíóúñÑ ]+?)\s*[:=-]\s*\$?\s*([\d.,]+)\s*$/);
    if (m) lineas.push([m[1].trim().toLowerCase(), Number(m[2].replace(/[.,]/g, ''))]);
  }
  return lineas;
}

function coincide(salida, esperado) {
  const leidas = leerSalida(salida).filter(([c]) => c !== 'total');
  return JSON.stringify(leidas) === JSON.stringify(esperado);
}

const OTROS_DATOS = 'fecha,categoria,monto\n2026-12-01,arriendo,350000\n2026-12-02,comida,4000\n2026-12-03,comida,6000\n';

export async function verificar(carpeta) {
  if (leer(carpeta, 'resumen.js') === null) {
    return [revision(false, 'Existe resumen.js', 'Dile el nombre exacto del script: resumen.js.')];
  }
  const csv = leer(carpeta, 'gastos.csv') ?? '';
  const esperado = totales(csv);
  const corrida = ejecutarNode(carpeta, ['resumen.js']);
  const salida = corrida.salida;
  const total = esperado.reduce((s, [, m]) => s + m, 0);
  const lineaTotal = leerSalida(salida).find(([c]) => c === 'total');
  const otra = conCopia(carpeta, { 'gastos.csv': OTROS_DATOS }, (copia) => ejecutarNode(copia, ['resumen.js']).salida);
  return [
    revision(true, 'Existe resumen.js'),
    revision(corrida.codigo === 0, 'node resumen.js corre sin errores', 'Pídele que lo ejecute él mismo antes de decirte que está listo.'),
    revision(
      esperado.every(([c, m]) => leerSalida(salida).some(([c2, m2]) => c2 === c && m2 === m)),
      'Cada categoría tiene su total correcto',
      'Muéstrale el formato exacto: "comida: 45200", una línea por categoría.',
    ),
    revision(coincide(salida, esperado), 'Las categorías van de mayor a menor gasto', 'Di el orden: "de mayor a menor gasto".'),
    revision(Boolean(lineaTotal) && lineaTotal[1] === total, `Termina con la línea "total: ${total}"`, 'Pide una última línea con el total: "total: N".'),
    revision(
      coincide(otra, totales(OTROS_DATOS)),
      'Funciona con otros datos (lee el CSV de verdad)',
      'Parece que los números están escritos en el código. Pídele: "debe leer gastos.csv cada vez; si cambio los datos, cambia el resumen".',
    ),
  ];
}
