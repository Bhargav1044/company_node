from flask import Blueprint, jsonify, request

from gst_manager import services


bp = Blueprint("api", __name__, url_prefix="/api")


@bp.get("/gstr1/months")
def months():
    gst_no = request.args.get("gst_no", "")
    return jsonify({"months": services.get_months_for_gst(gst_no)})


@bp.get("/cmp08/quarters")
def quarters():
    gst_no = request.args.get("gst_no", "")
    return jsonify({"quarters": services.get_quarters_for_gst(gst_no)})
