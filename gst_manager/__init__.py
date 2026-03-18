from __future__ import annotations

from dotenv import load_dotenv
from flask import Flask, request

from gst_manager.blueprints import register_blueprints
from gst_manager.config import Config
from gst_manager.constants import NAVIGATION
from gst_manager.db import init_app as init_db


def create_app(test_config: dict | None = None) -> Flask:
    load_dotenv()

    app = Flask(__name__, template_folder="../templates", static_folder="../static")
    app.config.from_object(Config)
    if test_config:
        app.config.update(test_config)

    init_db(app)
    register_blueprints(app)

    @app.context_processor
    def inject_navigation():
        return {
            "navigation": NAVIGATION,
            "current_path": request.path,
        }

    return app
