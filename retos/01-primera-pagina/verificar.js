import { leer, revision } from '../../src/comprobar.js';

const textoDe = (html, etiqueta) => {
  const m = html.match(new RegExp(`<${etiqueta}[^>]*>([\\s\\S]*?)</${etiqueta}>`, 'i'));
  return m ? m[1].replace(/<[^>]+>/g, '').trim() : '';
};

export async function verificar(carpeta) {
  const html = leer(carpeta, 'index.html');
  if (html === null) {
    return [
      revision(
        false,
        'Existe index.html',
        'No encontré index.html en esta carpeta. Dile al agente el nombre exacto del archivo y que lo cree aquí, no en otra carpeta.',
      ),
    ];
  }
  return [
    revision(true, 'Existe index.html'),
    revision(Boolean(textoDe(html, 'h1')), 'Tiene un título grande (h1) con texto', 'Pídele "un título h1 con mi nombre".'),
    revision(/<button\b/i.test(html), 'Tiene un botón', 'Pídele "un botón" con el texto que quieras que muestre.'),
    revision(
      /onclick|addEventListener\(\s*['"]click/i.test(html),
      'El botón hace algo al hacer clic',
      'Di qué pasa al hacer clic: "al hacer clic en el botón, cambia el color de fondo".',
    ),
    revision(
      /background/i.test(html),
      'Cambia el color de fondo',
      'Usa las palabras "color de fondo de la página" para que no cambie el color del botón o del texto.',
    ),
  ];
}
