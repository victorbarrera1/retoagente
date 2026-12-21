const pesos = (n) => '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const SEPARADOR = '-'.repeat(30);

function lineaItem(item) {
  const total = item.precio * item.cantidad;
  const nombre = item.nombre.length > 14 ? item.nombre.slice(0, 13) + '.' : item.nombre;
  return nombre.padEnd(15) + ('x' + item.cantidad).padEnd(5) + pesos(total).padStart(10);
}

function calcularDescuento(subtotal, cliente) {
  let descuento = cliente?.frecuente ? Math.round(subtotal * 0.05) : 0;
  if (subtotal > 50000) descuento += 2000;
  return descuento;
}

function lineasTotales(subtotal, descuento) {
  const neto = subtotal - descuento;
  const iva = Math.round((neto * 0.19) / 1.19);
  const lineas = ['Subtotal'.padEnd(20) + pesos(subtotal).padStart(10)];
  if (descuento > 0) lineas.push('Descuento'.padEnd(20) + ('-' + pesos(descuento)).padStart(10));
  lineas.push('IVA incluido'.padEnd(20) + pesos(iva).padStart(10));
  lineas.push('TOTAL'.padEnd(20) + pesos(neto).padStart(10));
  return lineas;
}

export function generarBoleta(items, cliente) {
  const subtotal = items.reduce((s, it) => s + it.precio * it.cantidad, 0);
  return [
    'BOLETA',
    'Cliente: ' + (cliente?.nombre || 'Sin nombre'),
    SEPARADOR,
    ...items.map(lineaItem),
    SEPARADOR,
    ...lineasTotales(subtotal, calcularDescuento(subtotal, cliente)),
    SEPARADOR,
    'Gracias por su compra',
  ].join('\n');
}
