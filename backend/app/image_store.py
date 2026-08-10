from __future__ import annotations
from dataclasses import dataclass
from io import BytesIO
from threading import Lock
from typing import Dict
from uuid import uuid4
from PIL import Image
@dataclass
class StoredImage:
    filename: str
    image: Image.Image
class ImageStore:
    def __init__(self) -> None:
        self._items: Dict[str, StoredImage] = {}
        self._lock = Lock()
    def save(self, filename: str, image_bytes: bytes) -> tuple[str, Image.Image]:
        with Image.open(BytesIO(image_bytes)) as img:
            image = img.convert("RGBA")
        image_id = uuid4().hex
        with self._lock:
            self._items[image_id] = StoredImage(filename=filename, image=image)
        return image_id, image
    def get(self, image_id: str) -> StoredImage | None:
        with self._lock:
            stored = self._items.get(image_id)
        return stored
