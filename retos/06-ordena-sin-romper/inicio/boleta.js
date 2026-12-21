// Genera el texto de una boleta. Funciona, pero es una sola función larga.
export function generarBoleta(items, cliente) {
  let lineas = [];
  lineas.push('BOLETA');
  lineas.push('Cliente: ' + (cliente && cliente.nombre ? cliente.nombre : 'Sin nombre'));
  lineas.push('-'.repeat(30));
  let subtotal = 0;
  for (let i = 0; i < items.length; i++) {
    let it = items[i];
    let t = it.precio * it.cantidad;
    subtotal = subtotal + t;
    let nombre = it.nombre;
    if (nombre.length > 14) {
      nombre = nombre.slice(0, 13) + '.';
    }
    let txt = String(t).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    lineas.push(nombre.padEnd(15) + ('x' + it.cantidad).padEnd(5) + ('$' + txt).padStart(10));
  }
  lineas.push('-'.repeat(30));
  let descuento = 0;
  if (cliente && cliente.frecuente) {
    descuento = Math.round(subtotal * 0.05);
  }
  if (subtotal > 50000) {
    descuento = descuento + 2000;
  }
  let neto = subtotal - descuento;
  let iva = Math.round(neto * 0.19 / 1.19);
  let f = (n) => '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  lineas.push('Subtotal'.padEnd(20) + f(subtotal).padStart(10));
  if (descuento > 0) {
    lineas.push('Descuento'.padEnd(20) + ('-' + f(descuento)).padStart(10));
  }
  lineas.push('IVA incluido'.padEnd(20) + f(iva).padStart(10));
  lineas.push('TOTAL'.padEnd(20) + f(neto).padStart(10));
  lineas.push('-'.repeat(30));
  lineas.push('Gracias por su compra');
  return lineas.join('\n');
}
