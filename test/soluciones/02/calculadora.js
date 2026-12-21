export function sumar(numeros) {
  let total = 0;
  for (const n of numeros) total += n;
  return total;
}

export function promedio(numeros) {
  if (numeros.length === 0) return 0;
  return sumar(numeros) / numeros.length;
}
