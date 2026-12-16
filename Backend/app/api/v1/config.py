from fastapi import APIRouter

from app.core.config import get_settings
from app.schemas.config import AppConfigResponse

router = APIRouter(tags=["configuration"])

TASK_CATEGORIES = [
    "PICKUP_DELIVERY",
    "PRINTING",
    "SHOPPING",
    "QUEUEING",
    "OTHER",
]


@router.get("/config", response_model=AppConfigResponse)
async def get_app_config() -> AppConfigResponse:
    settings = get_settings()
    return AppConfigResponse(
        fee_percent=settings.runr_fee_percent,
        min_price_kobo=settings.task_min_price_kobo,
        max_price_kobo=settings.task_max_price_kobo,
        categories=TASK_CATEGORIES,
        # Campus locations are not specified in the PRD; meeting_point accepts free text.
        campus_spots=[],
    )
