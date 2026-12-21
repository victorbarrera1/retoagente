import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { leerProgreso, marcarCompletado } from './progreso.js';
import { buscarReto, cargarVerificador, listarRetos } from './retos.js';
import { c, escribir } from './terminal.js';

export const VERSION = '0.1.0';

const MARCA = '.reto';

const AYUDA = `retoagente: retos guiados para aprender a pedirle cosas a un agente de código.

Uso:
  retoagente                 lista los retos y tu avance
  retoagente empezar N       crea la carpeta del reto N con sus archivos
  retoagente verificar       revisa lo que construyó el agente (dentro de la carpeta del reto)
  retoagente pista           muestra la siguiente pista del reto

Opciones:
  -C, --carpeta RUTA   usa otra carpeta (por defecto, la actual)
  -h, --ayuda          muestra esta ayuda
  -v, --version        muestra la versión

Funciona con Claude Code, Codex, OpenCode o cualquier agente que trabaje en una carpeta.`;

function nombreCarpeta(reto) {
  return `reto-${reto.id}`;
}

function retoDeCarpeta(carpeta) {
  const marca = join(carpeta, MARCA);
  if (!existsSync(marca)) return null;
  try {
    const datos = JSON.parse(readFileSync(marca, 'utf8'));
    return { reto: buscarReto(datos.id), datos };
  } catch {
    return null;
  }
}

function guardarMarca(carpeta, datos) {
  writeFileSync(join(carpeta, MARCA), `${JSON.stringify(datos, null, 2)}\n`, 'utf8');
}

export function textoReto(reto) {
  return [
    `# Reto ${reto.numero}: ${reto.titulo}`,
    '',
    `Nivel: ${reto.nivel} · unos ${reto.minutos} minutos`,
    '',
    '## Qué tiene que existir al final',
    '',
    reto.objetivo,
    '',
    '## Qué vas a aprender',
    '',
    reto.aprendes,
    '',
    '## Cómo se juega',
    '',
    '1. Abre tu agente en esta carpeta (claude, codex u opencode).',
    `2. Escribe tu pedido con tus palabras. Evita algo como: "${reto.pedidoVago}".`,
    '3. Cuando el agente termine, escribe en la terminal: retoagente verificar',
    '4. Si algo falla, el verificador te dice cómo pedirlo mejor. ¿Atascado? retoagente pista',
    '',
  ].join('\n');
}

function listar() {
  const progreso = leerProgreso();
  const retos = listarRetos();
  const hechos = retos.filter((r) => progreso.completados[r.id]).length;
  escribir(`${c.negrita('Retos para aprender a pedirle cosas a un agente')}  ${c.tenue(`${hechos}/${retos.length} completados`)}`);
  escribir('');
  for (const r of retos) {
    const marca = progreso.completados[r.id] ? c.verde('✓') : c.tenue('○');
    escribir(`  ${marca} ${String(r.numero).padStart(2)}. ${r.titulo.padEnd(30)} ${c.tenue(`${r.nivel}, ${r.minutos} min`)}`);
  }
  const siguiente = retos.find((r) => !progreso.completados[r.id]);
  escribir('');
  if (siguiente) escribir(`Empieza con: ${c.negrita(`retoagente empezar ${siguiente.numero}`)}`);
  else escribir(c.verde('¡Completaste todos los retos! Ya sabes pedirle cosas a un agente de forma directa.'));
  return 0;
}

function empezar(carpeta, numero) {
  const reto = buscarReto(numero);
  if (!reto) {
    escribir(c.rojo(`No existe el reto ${numero ?? ''}. Mira la lista con: retoagente`));
    return 1;
  }
  const destino = join(carpeta, nombreCarpeta(reto));
  if (existsSync(destino)) {
    escribir(c.amarillo(`Ya existe ${nombreCarpeta(reto)}. Entra con: cd ${nombreCarpeta(reto)}`));
    escribir(c.tenue('Si quieres empezar de cero, borra esa carpeta y vuelve a correr este comando.'));
    return 1;
  }
  cpSync(join(reto.ruta, 'inicio'), destino, { recursive: true });
  writeFileSync(join(destino, 'RETO.md'), textoReto(reto), 'utf8');
  guardarMarca(destino, { id: reto.id, intentos: 0, pistas: 0 });
  escribir(c.negrita(`Reto ${reto.numero}: ${reto.titulo}`));
  escribir('');
  escribir(reto.objetivo);
  escribir('');
  escribir(`${c.cian('1.')} cd ${nombreCarpeta(reto)}`);
  escribir(`${c.cian('2.')} Abre tu agente ahí (claude, codex u opencode) y pídeselo con tus palabras.`);
  escribir(`${c.cian('3.')} Cuando termine: ${c.negrita('retoagente verificar')}`);
  escribir('');
  escribir(c.tenue(`Evita pedidos vagos como "${reto.pedidoVago}". Todo esto está en RETO.md.`));
  return 0;
}

async function verificar(carpeta) {
  const encontrado = retoDeCarpeta(carpeta);
  if (!encontrado?.reto) {
    escribir(c.rojo('Esta carpeta no es un reto.'));
    escribir(`Entra a la carpeta de un reto (por ejemplo ${c.negrita('cd reto-01-primera-pagina')}) o empieza uno: retoagente empezar 1`);
    return 1;
  }
  const { reto, datos } = encontrado;
  const verificador = await cargarVerificador(reto);
  const revisiones = await verificador(carpeta, { inicio: join(reto.ruta, 'inicio') });
  datos.intentos = (datos.intentos || 0) + 1;
  guardarMarca(carpeta, datos);
  escribir(c.negrita(`Reto ${reto.numero}: ${reto.titulo}`) + c.tenue(`  (intento ${datos.intentos})`));
  escribir('');
  for (const r of revisiones) {
    escribir(`  ${r.ok ? c.verde('✓') : c.rojo('✗')} ${r.texto}`);
    if (!r.ok && r.consejo) escribir(c.tenue(`      ${r.consejo}`));
  }
  escribir('');
  const fallas = revisiones.filter((r) => !r.ok).length;
  if (fallas === 0) {
    marcarCompletado(reto.id, datos.intentos);
    escribir(c.verde(`¡Reto completado en ${datos.intentos} ${datos.intentos === 1 ? 'intento' : 'intentos'}!`));
    escribir(`${c.amarillo('Lo que aprendiste:')} ${reto.leccion}`);
    const siguiente = listarRetos().find((r) => r.numero === reto.numero + 1);
    if (siguiente) escribir(c.tenue(`Siguiente: cd .. && retoagente empezar ${siguiente.numero}`));
    return 0;
  }
  escribir(c.amarillo(`Faltan ${fallas}. Pídele al agente lo que falta usando los consejos de arriba y vuelve a verificar.`));
  escribir(c.tenue('¿Atascado? retoagente pista'));
  return 1;
}

function pista(carpeta) {
  const encontrado = retoDeCarpeta(carpeta);
  if (!encontrado?.reto) {
    escribir(c.rojo('Esta carpeta no es un reto. Entra a la carpeta de un reto primero.'));
    return 1;
  }
  const { reto, datos } = encontrado;
  const n = Math.min(datos.pistas || 0, reto.pistas.length - 1);
  escribir(`${c.amarillo(`Pista ${n + 1} de ${reto.pistas.length}:`)} ${reto.pistas[n]}`);
  datos.pistas = n + 1;
  guardarMarca(carpeta, datos);
  if (n + 1 < reto.pistas.length) escribir(c.tenue('Vuelve a escribir retoagente pista para ver la siguiente.'));
  return 0;
}

export function leerArgumentos(argv) {
  const o = { resto: [], carpeta: process.cwd() };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '-C' || a === '--carpeta') o.carpeta = resolve(argv[++i]);
    else if (a === '-h' || a === '--ayuda' || a === '--help') o.ayuda = true;
    else if (a === '-v' || a === '--version') o.version = true;
    else o.resto.push(a);
  }
  return o;
}

export async function main(argv) {
  const o = leerArgumentos(argv);
  if (o.version) {
    escribir(VERSION);
    return 0;
  }
  if (o.ayuda) {
    escribir(AYUDA);
    return 0;
  }
  const [comando, argumento] = o.resto;
  switch (comando) {
    case undefined:
    case 'lista':
      return listar();
    case 'empezar':
      return empezar(o.carpeta, argumento);
    case 'verificar':
      return verificar(o.carpeta);
    case 'pista':
      return pista(o.carpeta);
    default:
      escribir(c.rojo(`No conozco el comando "${comando}".`));
      escribir(AYUDA);
      return 1;
  }
}


