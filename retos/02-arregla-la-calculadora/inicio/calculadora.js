// Suma todos los números de una lista.
export function sumar(numeros) {
  let total = 0;
  for (let i = 1; i < numeros.length; i++) {
    total += numeros[i];
  }
  return total;
}

// Promedio de una lista. Una lista vacía tiene promedio 0.
export function promedio(numeros) {
  if (numeros.length === 0) return 0;
  return sumar(numeros) / (numeros.length - 1);
}
