from flask import Blueprint, render_template

from gst_manager import services


bp = Blueprint("dashboard", __name__)


@bp.get("/")
def index():
    return render_template("dashboard.html", stats=services.get_dashboard_stats())
