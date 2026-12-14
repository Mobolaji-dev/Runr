from fastapi import FastAPI

from app.api.v1.router import api_router
from app.core.errors import install_error_handlers

app = FastAPI(title="Runr API", version="0.1.0")
install_error_handlers(app)
app.include_router(api_router)


@app.get("/health", tags=["operations"])
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "runr-api"}
