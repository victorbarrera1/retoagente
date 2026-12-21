import { createServer } from 'node:http';
import { listar } from './agenda.js';

createServer((_, res) => {
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(listar()));
}).listen(3000, () => console.log('Agenda en http://localhost:3000'));
