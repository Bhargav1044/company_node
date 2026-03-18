import os


class Config:
    DATABASE_URL = os.getenv("DATABASE_URL", "")
    SECRET_KEY = os.getenv("FLASK_SECRET_KEY", "gst-manager-secret")
    ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "Amit")
    JSON_SORT_KEYS = False
    TEMPLATES_AUTO_RELOAD = True
