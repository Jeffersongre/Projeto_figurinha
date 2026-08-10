from __future__ import annotations

import base64
import os
from functools import lru_cache
from io import BytesIO
from pathlib import Path

from PIL import Image
from rembg import remove
from rembg.session_factory import new_session

CANVAS_SIZE = 512
MODEL_DIR = Path(__file__).resolve().parent.parent / ".u2net"
MODEL_NAME = os.environ.get("REMBG_MODEL", "u2netp")


def ensure_model_dir() -> None:
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    os.environ.setdefault("U2NET_HOME", str(MODEL_DIR))


@lru_cache(maxsize=1)
def get_rembg_session():
    ensure_model_dir()
    return new_session(MODEL_NAME)


def remove_background(image_bytes: bytes) -> bytes:
    return remove(image_bytes, session=get_rembg_session())


def image_to_base64(image: Image.Image, image_format: str = "PNG") -> str:
    buffer = BytesIO()
    image.save(buffer, format=image_format)
    return base64.b64encode(buffer.getvalue()).decode("utf-8")


def compose_sticker(image: Image.Image, scale: float, offset_x: float, offset_y: float, output_format: str) -> bytes:
    canvas = Image.new("RGBA", (CANVAS_SIZE, CANVAS_SIZE), (0, 0, 0, 0))
    resized_width = max(1, int(image.width * scale))
    resized_height = max(1, int(image.height * scale))
    resized = image.resize((resized_width, resized_height), Image.Resampling.LANCZOS)
    position_x = int(CANVAS_SIZE / 2 - resized_width / 2 + offset_x)
    position_y = int(CANVAS_SIZE / 2 - resized_height / 2 + offset_y)
    canvas.alpha_composite(resized, (position_x, position_y))

    buffer = BytesIO()
    if output_format == "png":
        canvas.save(buffer, format="PNG")
    else:
        canvas.save(buffer, format="WEBP", lossless=True, quality=100, method=6)
    return buffer.getvalue()
