// Guarda qué retos completó la persona, en su carpeta personal.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export function rutaProgreso() {
  return process.env.RETOAGENTE_PROGRESO || join(homedir(), '.retoagente.json');
}

export function leerProgreso() {
  const ruta = rutaProgreso();
  if (!existsSync(ruta)) return { completados: {} };
  try {
    const datos = JSON.parse(readFileSync(ruta, 'utf8'));
    return { completados: datos.completados || {} };
  } catch {
    return { completados: {} };
  }
}

export function marcarCompletado(id, intentos) {
  const progreso = leerProgreso();
  if (!progreso.completados[id]) progreso.completados[id] = { fecha: new Date().toISOString(), intentos };
  writeFileSync(rutaProgreso(), `${JSON.stringify(progreso, null, 2)}\n`, 'utf8');
  return progreso;
}
