import { importar, leer, revision } from '../../src/comprobar.js';

export async function verificar(carpeta) {
  if (leer(carpeta, 'propina.js') === null) {
    return [revision(false, 'Existe propina.js', 'Dile el nombre exacto del archivo: propina.js.')];
  }
  let m;
  try {
    m = await importar(carpeta, 'propina.js');
  } catch (error) {
    return [
      revision(true, 'Existe propina.js'),
      revision(false, 'propina.js se puede cargar', `Node no pudo cargarlo (${error.message.split('\n')[0]}). Pídele que use "export function".`),
    ];
  }
  const llama = (f) => {
    try {
      return f();
    } catch {
      return 'error';
    }
  };
  const tiene = typeof m.calcularPropina === 'function' && typeof m.dividirCuenta === 'function';
  if (!tiene) {
    return [
      revision(true, 'Existe propina.js'),
      revision(false, 'Exporta calcularPropina y dividirCuenta', 'Escribe los nombres exactos de las funciones y pide que se exporten con export.'),
    ];
  }
  const lanza = (() => {
    try {
      m.dividirCuenta(1000, 0);
      return false;
    } catch {
      return true;
    }
  })();
  return [
    revision(true, 'Existe propina.js'),
    revision(true, 'Exporta calcularPropina y dividirCuenta'),
    revision(llama(() => m.calcularPropina(25000)) === 2500, 'Usa 10% si no le das porcentaje', 'Di qué porcentaje usar por defecto: "si no doy porcentaje, usa 10".'),
    revision(
      llama(() => m.calcularPropina(19990, 15)) === 2999,
      'Redondea la propina al peso más cercano',
      'Da un ejemplo: "calcularPropina(19990, 15) debe dar 2999".',
    ),
    revision(llama(() => m.dividirCuenta(30000, 4)) === 8250, 'Divide la cuenta con la propina incluida', 'Da un ejemplo: "dividirCuenta(30000, 4) da 8250".'),
    revision(
      llama(() => m.dividirCuenta(10000, 3)) === 3667,
      'Redondea hacia arriba lo que paga cada persona',
      'Di "redondeado hacia arriba" y da un ejemplo: "dividirCuenta(10000, 3) da 3667".',
    ),
    revision(lanza, 'Avisa con un error si hay 0 personas', 'Di qué pasa en el caso raro: "si personas es menor que 1, lanza un error".'),
  ];
}
