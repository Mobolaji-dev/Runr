from pydantic import BaseModel


class AppConfigResponse(BaseModel):
    fee_percent: int
    min_price_kobo: int
    max_price_kobo: int
    categories: list[str]
    campus_spots: list[str]
