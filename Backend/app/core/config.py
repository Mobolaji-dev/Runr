from functools import lru_cache

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy.engine import make_url


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_env: str = "development"
    database_url: str = "postgresql+asyncpg://runr:runr@localhost:5432/runr"
    supabase_url: str = ""
    supabase_publishable_key: str = ""
    novac_base_url: str = "https://api.novacpayment.com/api/v1"
    novac_api_key: str = ""
    novac_checkout_redirect_url: str = ""
    runr_fee_percent: int = 10
    task_min_price_kobo: int = 20_000
    task_max_price_kobo: int = 2_000_000
    auto_release_hours: int = 24
    proximity_radius_m: int = 150

    @model_validator(mode="after")
    def normalize_connection_urls(self) -> "Settings":
        self.supabase_url = self.supabase_url.rstrip("/")
        self.novac_base_url = (self.novac_base_url or "https://api.novacpayment.com/api/v1").rstrip("/")
        database_url = make_url(self.database_url)
        if database_url.drivername == "postgresql" or database_url.drivername.startswith("postgresql+"):
            query = dict(database_url.query)
            sslmode = query.pop("sslmode", None)
            if sslmode and "ssl" not in query:
                query["ssl"] = sslmode
            database_url = database_url.set(drivername="postgresql+asyncpg", query=query)
            self.database_url = database_url.render_as_string(hide_password=False)
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
