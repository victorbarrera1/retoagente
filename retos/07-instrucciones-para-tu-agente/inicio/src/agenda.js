// Guarda citas en memoria y evita que dos citas choquen.
const citas = [];

export function agendar(nombre, inicio, minutos) {
  const fin = inicio + minutos;
  const choca = citas.some((c) => inicio < c.fin && c.inicio < fin);
  if (choca) throw new Error('Ese horario ya está tomado');
  citas.push({ nombre, inicio, fin });
  return citas.length;
}

export function listar() {
  return [...citas].sort((a, b) => a.inicio - b.inicio);
}
