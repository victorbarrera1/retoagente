// Carga los retos desde la carpeta retos/. Cada reto tiene:
//   reto.json     título, objetivo, pistas y lección
//   inicio/       archivos con los que empieza la persona
//   verificar.js  revisa lo que construyó el agente
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const CARPETA_RETOS = fileURLToPath(new URL('../retos/', import.meta.url));

export function listarRetos() {
  return readdirSync(CARPETA_RETOS)
    .filter((d) => /^\d{2}-/.test(d) && existsSync(join(CARPETA_RETOS, d, 'reto.json')))
    .sort()
    .map((carpeta) => {
      const datos = JSON.parse(readFileSync(join(CARPETA_RETOS, carpeta, 'reto.json'), 'utf8'));
      return { ...datos, id: carpeta, numero: Number.parseInt(carpeta, 10), ruta: join(CARPETA_RETOS, carpeta) };
    });
}

export function buscarReto(numeroOId) {
  const lista = listarRetos();
  const n = Number.parseInt(numeroOId, 10);
  return lista.find((r) => r.id === numeroOId || r.numero === n) || null;
}

export async function cargarVerificador(reto) {
  const modulo = await import(pathToFileURL(join(reto.ruta, 'verificar.js')).href);
  return modulo.verificar;
}
