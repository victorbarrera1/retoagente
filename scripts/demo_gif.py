"""Genera docs/demo.gif ejecutando comandos reales de retoagente.

Uso:  pip install pillow && python scripts/demo_gif.py
"""

import shutil
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from gif import grabar  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
BIN = ["node", str(RAIZ / "bin" / "retoagente.js")]

PRIMER_INTENTO = """export function calcularPropina(total, porcentaje) {
  return total * porcentaje / 100;
}

export function dividirCuenta(total, personas, porcentaje) {
  return (total + calcularPropina(total, porcentaje)) / personas;
}
"""


def escribir(ruta: Path, texto: str):
    return lambda: ruta.write_text(texto, encoding="utf-8")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        base = Path(tmp) / "aprendiendo"
        base.mkdir()
        reto = base / "reto-03-divide-la-cuenta"
        env = {"RETOAGENTE_PROGRESO": str(Path(tmp) / "progreso.json")}
        solucion = (RAIZ / "test" / "soluciones" / "03" / "propina.js").read_text(encoding="utf-8")
        escenas = [
            {"cmd": "retoagente", "argv": BIN, "cwd": base, "env": env, "pausa": 3000},
            {"cmd": "retoagente empezar 3", "argv": [*BIN, "empezar", "3"], "cwd": base, "env": env, "pausa": 3500, "limpiar": False},
            {"cmd": "cd reto-03-divide-la-cuenta", "pausa": 600, "limpiar": False},
            {
                "cmd": '# claude "hazme una calculadora de propinas en propina.js"',
                "antes": lambda: None,
                "pausa": 1500,
            },
            {
                "cmd": "retoagente verificar",
                "argv": [*BIN, "verificar"],
                "cwd": reto,
                "env": env,
                "antes": escribir(reto / "propina.js", PRIMER_INTENTO),
                "pausa": 6500,
            },
            {"cmd": "# le pides lo que faltaba, con ejemplos exactos", "pausa": 1500, "limpiar": False},
            {
                "cmd": "retoagente verificar",
                "argv": [*BIN, "verificar"],
                "cwd": reto,
                "env": env,
                "antes": escribir(reto / "propina.js", solucion),
                "pausa": 6000,
            },
        ]
        grabar(escenas, RAIZ / "docs" / "demo.gif", titulo="retoagente")
        shutil.rmtree(base, ignore_errors=True)
