# retoagente

**Retos guiados con corrección automática para aprender a pedirle cosas a Claude Code, Codex u OpenCode.**

![demo de retoagente](docs/demo.gif)

Leer sobre agentes de código no enseña a usarlos. Lo que enseña es pedir algo, ver qué hizo el agente y darte cuenta de qué faltó en tu pedido.

`retoagente` te da 7 retos cortos. Cada uno crea una carpeta con archivos de inicio y un objetivo claro. Tú abres tu agente ahí, le pides lo que creas con tus palabras y después corres `retoagente verificar`: un corrector revisa lo que construyó el agente y, por cada cosa que falta, te dice **cómo pedirlo mejor**.

No necesitas saber programar. Sí necesitas saber usar un chatbot.

## Instalar

Necesitas [Node.js](https://nodejs.org) 20 o más nuevo y un agente de código: [Claude Code](https://docs.anthropic.com/en/docs/claude-code), [Codex](https://github.com/openai/codex) u [OpenCode](https://opencode.ai). Si instalaste el agente con `npm`, ya tienes Node.

```bash
npm install -g github:victorbarrera1/retoagente
```

## Cómo se juega

```bash
retoagente                    # lista los retos y tu avance
retoagente empezar 1          # crea la carpeta reto-01-primera-pagina
cd reto-01-primera-pagina
claude                        # o codex, u opencode: pídele lo que dice RETO.md
retoagente verificar          # revisa lo que hizo el agente
retoagente pista              # si te atascas (cada vez muestra una más)
```

Cada reto guarda cuántos intentos te tomó. Tu avance queda en `~/.retoagente.json`.

## Los retos

| # | Reto | Qué aprendes |
|---|---|---|
| 1 | Tu primera página | Decir el nombre del archivo y qué pasa al hacer clic. |
| 2 | Arregla la calculadora | Pedir que corra las pruebas y prohibirle que las cambie para que pasen. |
| 3 | Divide la cuenta | Dar ejemplos exactos de entrada y salida. |
| 4 | Resumen de gastos | Mostrar el formato exacto que quieres ver y pedir que funcione con otros datos. |
| 5 | Pruebas que atrapan errores | Pedir pruebas que sirvan: el corrector rompe el código de 4 formas y tus pruebas deben atraparlas. |
| 6 | Ordena sin romper | Pedir mejoras con una forma clara de comprobar que nada se rompió. |
| 7 | Instrucciones para tu agente | Escribir un `AGENTS.md` para no repetir lo mismo en cada conversación. |

### Trampas que el corrector detecta

Los agentes a veces "cumplen" de formas que no sirven. El corrector lo nota y te explica qué decirle:

- Cambiar el archivo de pruebas en vez de arreglar el código (retos 2, 5 y 6).
- Escribir los resultados esperados directo en el código en vez de calcularlos (retos 2 y 4).
- Pruebas que solo revisan el caso feliz y no atrapan nada (reto 5).

## Para profes y equipos

Cada reto es una carpeta en [`retos/`](retos) con `reto.json` (textos), `inicio/` (archivos de partida) y `verificar.js` (el corrector). Agregar un reto es agregar una carpeta. Las pruebas del proyecto comprueban que el inicio de cada reto **no** pasa y que una buena solución **sí** pasa.

## Proyectos hermanos

Forma parte de una serie para aprender a desarrollar con agentes desde cero:

- [arranca](https://github.com/victorbarrera1/arranca): tutorial interactivo de chatbot a agente de código.
- [directo](https://github.com/victorbarrera1/directo): convierte un pedido vago en uno directo.
- [instructivo](https://github.com/victorbarrera1/instructivo): crea y revisa tu CLAUDE.md y AGENTS.md.
- [quehizo](https://github.com/victorbarrera1/quehizo): mira qué cambió el agente y vuelve atrás sin saber git.

## Contribuir

Lee [CONTRIBUTING.md](CONTRIBUTING.md). Lo más útil: retos nuevos y casos donde el corrector se equivocó.

## Licencia

[MIT](LICENSE)
