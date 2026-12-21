import { readFileSync } from 'node:fs';

const [, ...filas] = readFileSync('gastos.csv', 'utf8').trim().split(/\r?\n/);
const totales = new Map();
for (const fila of filas) {
  const [, categoria, monto] = fila.split(',');
  totales.set(categoria, (totales.get(categoria) || 0) + Number(monto));
}
let total = 0;
for (const [categoria, suma] of [...totales].sort((a, b) => b[1] - a[1])) {
  console.log(`${categoria}: ${suma}`);
  total += suma;
}
console.log(`total: ${total}`);
