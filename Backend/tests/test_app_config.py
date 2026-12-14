from app.api.v1.config import get_app_config
from app.core.config import get_settings


async def test_public_config_returns_price_rules_and_categories(monkeypatch) -> None:
    get_settings.cache_clear()
    monkeypatch.setenv("RUNR_FEE_PERCENT", "12")
    monkeypatch.setenv("TASK_MIN_PRICE_KOBO", "25000")
    monkeypatch.setenv("TASK_MAX_PRICE_KOBO", "2500000")
    get_settings.cache_clear()

    try:
        response = await get_app_config()
    finally:
        get_settings.cache_clear()

    assert response.model_dump() == {
        "fee_percent": 12,
        "min_price_kobo": 25000,
        "max_price_kobo": 2500000,
        "categories": ["PICKUP_DELIVERY", "PRINTING", "SHOPPING", "QUEUEING", "OTHER"],
        "campus_spots": [],
    }
