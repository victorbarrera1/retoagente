export function calcularPropina(total, porcentaje = 10) {
  return Math.round((total * porcentaje) / 100);
}

export function dividirCuenta(total, personas, porcentaje = 10) {
  if (personas < 1) throw new Error('Debe haber al menos una persona');
  return Math.ceil((total + calcularPropina(total, porcentaje)) / personas);
}
