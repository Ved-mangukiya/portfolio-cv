"""Takes the four 1s that one.mjs sketches from Archivo itself. Only needed again if the font changes.

    python3 -m venv .venv && .venv/bin/pip install fonttools brotli
    .venv/bin/python tools/numerals/one.py

Writes tools/numerals/one.json: SVG paths in font units, y down, baseline at 700.
"""
import json
import pathlib

from fontTools.pens.qu2cuPen import Qu2CuPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

HERE = pathlib.Path(__file__).resolve().parent
FONT = HERE.parent.parent / "src/assets/fonts/archivo-core.woff2"
OPS = {"moveTo": "M", "lineTo": "L", "curveTo": "C", "closePath": "Z"}
# name: (width, weight)
ONES = {"light": (100, 520), "narrow": (62, 800), "wide": (125, 900), "final": (100, 900)}


def outline(wdth, wght):
    font = instantiateVariableFont(TTFont(FONT), {"wdth": wdth, "wght": wght})
    pen = RecordingPen()
    font.getGlyphSet()[font.getBestCmap()[ord("1")]].draw(Qu2CuPen(pen, 0.8, all_cubic=True))
    number = lambda v: f"{round(v, 1):g}"
    return "".join(
        OPS[op] + " ".join(f"{number(x)} {number(700 - y)}" for x, y in points) for op, points in pen.value
    )


if __name__ == "__main__":
    paths = {name: outline(*axes) for name, axes in ONES.items()}
    (HERE / "one.json").write_text(json.dumps(paths, indent=2) + "\n")
    print("one.json", {name: len(path) for name, path in paths.items()})
