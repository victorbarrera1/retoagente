// Herramientas que usan los verificadores de cada reto.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Un resultado de revisión: ok, qué se revisó y, si falla, cómo pedirlo mejor. */
export const revision = (ok, texto, consejo = '') => ({ ok: Boolean(ok), texto, consejo });

export function leer(carpeta, archivo) {
  const ruta = join(carpeta, archivo);
  return existsSync(ruta) ? readFileSync(ruta, 'utf8') : null;
}

/** Ejecuta un comando de Node en la carpeta, con tiempo límite. */
export function ejecutarNode(carpeta, args, { tiempo = 15000 } = {}) {
  // Si estas revisiones corren dentro de otras pruebas, Node avisa con
  // NODE_TEST_CONTEXT y cambia su salida. Lo quitamos para que sea siempre igual.
  const env = { ...process.env, NO_COLOR: '1' };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, args, { cwd: carpeta, encoding: 'utf8', timeout: tiempo, env });
  return { codigo: r.status, salida: `${r.stdout || ''}${r.stderr || ''}`, seAcaboElTiempo: r.error?.code === 'ETIMEDOUT' };
}

/** Corre las pruebas de node:test indicadas. */
export function correrPruebas(carpeta, archivos) {
  return ejecutarNode(carpeta, ['--test', '--test-reporter=tap', ...archivos], { tiempo: 30000 });
}

/** Importa un módulo de la persona sin que la caché de Node devuelva una versión vieja. */
export async function importar(carpeta, archivo) {
  const url = pathToFileURL(join(carpeta, archivo));
  url.searchParams.set('v', String(Date.now() + Math.random()));
  return import(url.href);
}

/** Copia la carpeta a un lugar temporal, cambia archivos y llama a la función. */
export function conCopia(carpeta, reemplazos, funcion) {
  const copia = mkdtempSync(join(tmpdir(), 'retoagente-'));
  try {
    cpSync(carpeta, copia, { recursive: true, filter: (f) => !f.includes('node_modules') });
    for (const [archivo, texto] of Object.entries(reemplazos)) writeFileSync(join(copia, archivo), texto);
    return funcion(copia);
  } finally {
    rmSync(copia, { recursive: true, force: true });
  }
}

/** ¿El archivo sigue igual que en el inicio del reto? */
export function sinCambios(carpeta, rutaInicio, archivo) {
  const actual = leer(carpeta, archivo);
  const original = leer(rutaInicio, archivo);
  const normalizar = (t) => (t ?? '').replace(/\r\n/g, '\n').trim();
  return actual !== null && normalizar(actual) === normalizar(original);
}
