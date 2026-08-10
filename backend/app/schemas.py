from pydantic import BaseModel, Field
class ProcessResponse(BaseModel):
    id: str
    filename: str
    mime_type: str
    width: int
    height: int
    image_base64: str
class ExportRequest(BaseModel):
    imageId: str = Field(..., min_length=1)
    scale: float = Field(..., gt=0)
    offsetX: float
    offsetY: float
    format: str = Field(..., pattern="^(png|webp)$")
