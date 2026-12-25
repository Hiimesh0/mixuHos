import os
import secrets
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent


def _resolve_secret_key() -> str:
    env_key = os.environ.get("DJANGO_SECRET_KEY", "").strip()
    if env_key:
        return env_key
    data_dir = Path(os.environ["MIXU_DATA_DIR"]) if os.environ.get("MIXU_DATA_DIR") else (BASE_DIR / "data")
    key_file = data_dir / ".secret_key"
    try:
        if key_file.exists():
            stored = key_file.read_text(encoding="utf-8").strip()
            if len(stored) >= 32:
                return stored
        data_dir.mkdir(parents=True, exist_ok=True)
        generated = secrets.token_urlsafe(48)
        key_file.write_text(generated, encoding="utf-8")
        return generated
    except OSError:
        return secrets.token_urlsafe(48)


SECRET_KEY = _resolve_secret_key()
DEBUG = os.environ.get("DJANGO_DEBUG", "False").lower() in ("1", "true", "yes")
_env_hosts = os.environ.get("DJANGO_ALLOWED_HOSTS", "").strip()
ALLOWED_HOSTS = [h.strip() for h in _env_hosts.split(",") if h.strip()] if _env_hosts else ["127.0.0.1", "localhost", "[::1]", "testserver"]

INSTALLED_APPS = [
    "rest_framework",
    "patients",
]

MIDDLEWARE = [
    "hospital_backend.middleware.SimpleCorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "django.middleware.common.CommonMiddleware",
]

ROOT_URLCONF = "hospital_backend.urls"

TEMPLATES = []

WSGI_APPLICATION = "hospital_backend.wsgi.application"

# JSON storage mode by default; opt into SQLite or PostgreSQL via MIXU_DB_ENGINE
_db_engine = os.environ.get("MIXU_DB_ENGINE", "").strip().lower()
if _db_engine == "postgresql":
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.postgresql",
            "NAME": os.environ.get("PGDATABASE", "mixu_hospital"),
            "USER": os.environ.get("PGUSER", "postgres"),
            "PASSWORD": os.environ.get("PGPASSWORD", ""),
            "HOST": os.environ.get("PGHOST", "127.0.0.1"),
            "PORT": os.environ.get("PGPORT", "5432"),
        }
    }
elif _db_engine == "sqlite":
    _sqlite_dir = Path(os.environ["MIXU_DATA_DIR"]) if os.environ.get("MIXU_DATA_DIR") else (BASE_DIR / "data")
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": os.environ.get("MIXU_DB_PATH") or str(_sqlite_dir / "mixu_hospital.sqlite3"),
        }
    }
else:
    DATABASES = {}

LANGUAGE_CODE = "en-us"
TIME_ZONE = "Asia/Kolkata"
USE_I18N = True
USE_TZ = True

REST_FRAMEWORK = {
    "DEFAULT_RENDERER_CLASSES": [
        "rest_framework.renderers.JSONRenderer",
    ],
    "DEFAULT_PARSER_CLASSES": [
        "rest_framework.parsers.JSONParser",
    ],
    "UNAUTHENTICATED_USER": None,
}
