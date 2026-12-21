import { leer, revision } from '../../src/comprobar.js';

export async function verificar(carpeta) {
  const texto = leer(carpeta, 'AGENTS.md') ?? leer(carpeta, 'CLAUDE.md');
  if (texto === null) {
    return [revision(false, 'Existe AGENTS.md', 'Dile el nombre exacto: AGENTS.md, en esta carpeta.')];
  }
  const lineas = texto.trim().split(/\r?\n/);
  const reglas = lineas.filter((l) => /^\s*[-*\d.]+\s*(no |nunca |jamás |jamas |evita )/i.test(l));
  return [
    revision(true, 'Existe AGENTS.md'),
    revision(
      lineas.length > 0 && lineas.length <= 80,
      `Tiene ${lineas.length} líneas (máximo 80)`,
      'Pide "menos de 80 líneas". El agente lo lee completo en cada conversación.',
    ),
    revision(/agenda|cita/i.test(texto), 'Dice qué es el proyecto', 'Pide "una oración que diga qué es el proyecto".'),
    revision(/npm (run )?test/.test(texto), 'Dice cómo se prueba (npm test)', 'Pídele que lea package.json y anote el comando para probar.'),
    revision(/npm (run )?start/.test(texto), 'Dice cómo se ejecuta (npm start)', 'Pídele que anote también el comando para ejecutar.'),
    revision(
      reglas.length >= 2,
      `Tiene al menos 2 reglas de qué no hacer (encontré ${reglas.length})`,
      'Pide una sección Reglas con frases que empiecen con "No" o "Nunca".',
    ),
  ];
}
