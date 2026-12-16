from sqlalchemy.engine import make_url

from app.core.config import Settings


def test_settings_adapt_standard_postgres_url_for_asyncpg() -> None:
    settings = Settings(
        _env_file=None,
        supabase_url="https://runr-test.supabase.co/",
        database_url="postgresql://runr:db-password@db.example.test:5432/runr?sslmode=require",
    )

    database_url = make_url(settings.database_url)
    assert database_url.drivername == "postgresql+asyncpg"
    assert database_url.query["ssl"] == "require"
    assert "sslmode" not in database_url.query
    assert settings.supabase_url == "https://runr-test.supabase.co"


def test_settings_parse_comma_separated_cors_origins() -> None:
    settings = Settings(
        _env_file=None,
        cors_origins=" https://runr.example/ , http://localhost:3000 ",
    )

    assert settings.cors_origins_list == ["https://runr.example", "http://localhost:3000"]
