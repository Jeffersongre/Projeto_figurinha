from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from PIL import UnidentifiedImageError

from .image_service import compose_sticker, image_to_base64, remove_background
from .image_store import ImageStore
from .schemas import ExportRequest, ProcessResponse

MAX_FILE_SIZE = 15 * 1024 * 1024
STATIC_DIR = Path(__file__).resolve().parent / "static"
logger = logging.getLogger(__name__)

store = ImageStore()


@asynccontextmanager
async def lifespan(_: FastAPI):
    yield


app = FastAPI(title="Sticker Maker API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

if (STATIC_DIR / "_next").exists():
    app.mount("/_next", StaticFiles(directory=STATIC_DIR / "_next"), name="next-assets")

if (STATIC_DIR / "static").exists():
    app.mount("/static", StaticFiles(directory=STATIC_DIR / "static"), name="static-assets")


@app.get("/api/health")
async def healthcheck():
    return {"status": "ok"}


@app.post("/api/process", response_model=ProcessResponse)
async def process_image(file: UploadFile = File(...)):
    contents = await file.read()
    if not contents:
        raise HTTPException(status_code=400, detail="Arquivo vazio.")
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="Arquivo excede o limite de 15 MB.")

    try:
        removed_bg = remove_background(contents)
        image_id, image = store.save(file.filename or "sticker.png", removed_bg)
    except UnidentifiedImageError as exc:
        raise HTTPException(status_code=400, detail="Não foi possível ler a imagem enviada.") from exc
    except Exception as exc:
        logger.exception("Falha ao remover o fundo da imagem")
        raise HTTPException(status_code=500, detail="Falha ao remover o fundo da imagem.") from exc

    return ProcessResponse(
        id=image_id,
        filename=file.filename or "sticker.png",
        mime_type="image/png",
        width=image.width,
        height=image.height,
        image_base64=image_to_base64(image),
    )


@app.post("/api/export")
async def export_image(payload: ExportRequest):
    stored = store.get(payload.imageId)
    if stored is None:
        raise HTTPException(status_code=404, detail="Imagem processada não encontrada.")

    try:
        content = compose_sticker(
            image=stored.image,
            scale=payload.scale,
            offset_x=payload.offsetX,
            offset_y=payload.offsetY,
            output_format=payload.format,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail="Falha ao exportar a figurinha.") from exc

    media_type = "image/png" if payload.format == "png" else "image/webp"
    return Response(content=content, media_type=media_type)


@app.get("/{full_path:path}")
async def serve_frontend(full_path: str):
    if not STATIC_DIR.exists():
        raise HTTPException(status_code=404, detail="Frontend não disponível neste deploy.")

    requested_path = STATIC_DIR / full_path
    if full_path and requested_path.exists() and requested_path.is_file():
        return FileResponse(requested_path)

    index_file = STATIC_DIR / "index.html"
    if index_file.exists():
        return FileResponse(index_file)

    raise HTTPException(status_code=404, detail="Frontend não encontrado.")
