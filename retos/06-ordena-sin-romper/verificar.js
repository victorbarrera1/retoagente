import { correrPruebas, leer, revision, sinCambios } from '../../src/comprobar.js';

/**
 * Encuentra las funciones de un archivo y cuenta sus líneas.
 * Reconoce "function nombre(", "const nombre = (...) =>" y "const nombre = function".
 * No es un analizador completo de JavaScript: basta para los retos.
 */
export function funciones(codigo) {
  const encontradas = [];
  const patron = /(?:^|\n)[ \t]*(?:export\s+)?(?:async\s+)?(?:function\s+([\w$]+)\s*\(|(?:const|let)\s+([\w$]+)\s*=\s*(?:async\s+)?(?:function\b|\([^)]*\)\s*=>|[\w$]+\s*=>))/g;
  for (const m of codigo.matchAll(patron)) {
    const nombre = m[1] || m[2];
    const inicio = m.index + m[0].length;
    const llave = codigo.indexOf('{', inicio);
    const finLinea = codigo.indexOf('\n', inicio);
    let fin;
    if (llave === -1 || (finLinea !== -1 && llave > finLinea && !/\)\s*$/.test(codigo.slice(inicio, finLinea)))) {
      fin = finLinea === -1 ? codigo.length : finLinea;
    } else {
      let profundidad = 0;
      fin = llave;
      for (let i = llave; i < codigo.length; i += 1) {
        if (codigo[i] === '{') profundidad += 1;
        else if (codigo[i] === '}') {
          profundidad -= 1;
          if (profundidad === 0) {
            fin = i;
            break;
          }
        }
      }
    }
    const lineas = codigo.slice(m.index, fin + 1).trim().split('\n').length;
    encontradas.push({ nombre, lineas });
  }
  return encontradas;
}

export async function verificar(carpeta, { inicio }) {
  const codigo = leer(carpeta, 'boleta.js');
  if (codigo === null) return [revision(false, 'Existe boleta.js', '¿Estás en la carpeta del reto?')];
  const lista = funciones(codigo).filter((f) => f.lineas > 1);
  const largas = lista.filter((f) => f.lineas > 25);
  const pruebas = correrPruebas(carpeta, ['boleta.test.js']);
  return [
    revision(
      sinCambios(carpeta, inicio, 'boleta.test.js'),
      'boleta.test.js sigue igual',
      'El agente cambió las pruebas. Dile: "no toques boleta.test.js".',
    ),
    revision(pruebas.codigo === 0, 'Las pruebas siguen pasando', 'Pídele que corra npm test después de cada cambio y que no termine si falla.'),
    revision(
      lista.length >= 3,
      `Hay al menos 3 funciones (encontré ${lista.length})`,
      'Pide un número concreto: "divide generarBoleta en al menos 3 funciones".',
    ),
    revision(
      largas.length === 0,
      'Ninguna función pasa de 25 líneas',
      `Todavía hay funciones largas: ${largas.map((f) => `${f.nombre} (${f.lineas} líneas)`).join(', ')}. Pide "menos de 25 líneas cada una".`,
    ),
  ];
}
