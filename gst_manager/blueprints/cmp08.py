from flask import Blueprint, flash, redirect, render_template, request, session, url_for

from gst_manager import services
from gst_manager.constants import ARN_EXCEPTIONS
from gst_manager.route_utils import admin_password_matches, clear_pending, merged_form, pending_form


bp = Blueprint("cmp08", __name__, url_prefix="/cmp08")

PENDING_CMP08_ARN = "pending_cmp08_arn"


def _table_context():
    return {"rows": services.fetch_cmp08_data()}


def _arn_context(form_data: dict, show_password_modal: bool = False, modal_error: str = ""):
    available_quarters = services.get_quarters_for_gst(form_data.get("gst_no", "")) if form_data.get("gst_no") else []
    return {
        "form_data": form_data,
        "all_quarters": services.quarter_options(),
        "available_quarters": available_quarters,
        "show_password_modal": show_password_modal,
        "modal_error": modal_error,
        **_table_context(),
    }


@bp.route("/add", methods=["GET", "POST"])
def add_data():
    form_data = services.default_cmp08_form()
    if request.method == "POST":
        form_data = merged_form(services.default_cmp08_form(), request.form)
        result = services.add_new_data_to_cmp08(form_data)
        if result["success"]:
            flash(result["message"], "success")
            return redirect(url_for("cmp08.add_data"))
        flash(result["message"], "error")

    return render_template(
        "cmp08/add.html",
        form_data=form_data,
        all_quarters=services.quarter_options(),
        **_table_context(),
    )


@bp.route("/search", methods=["GET", "POST"])
def search_update():
    form_data = services.default_search_form("Quarterly")
    search_gst = ""
    data_found = False

    if request.method == "POST":
        action = request.form.get("action", "search")
        if action == "search":
            search_gst = request.form.get("search_gst", "").strip()
            result = services.search_cmp08_data(search_gst)
            if result["success"] and result["data"]:
                form_data = merged_form(services.default_search_form("Quarterly"), result["data"])
                data_found = True
                flash("Data found", "success")
            else:
                flash(result["message"], "error")
        elif action == "update":
            form_data = merged_form(services.default_search_form("Quarterly"), request.form)
            search_gst = form_data["gst_no"]
            data_found = True
            result = services.update_cmp08_data(form_data)
            if result["success"]:
                flash(result["message"], "success")
                return redirect(url_for("cmp08.search_update"))
            flash(result["message"], "error")

    return render_template(
        "cmp08/search.html",
        form_data=form_data,
        search_gst=search_gst,
        data_found=data_found,
        **_table_context(),
    )


@bp.get("/view")
def view_data():
    clear_pending(PENDING_CMP08_ARN)
    return render_template("cmp08/view.html", **_table_context())


@bp.route("/arn", methods=["GET", "POST"])
def update_arn():
    if request.method == "GET":
        clear_pending(PENDING_CMP08_ARN)
        return render_template(
            "cmp08/arn.html",
            arn_exceptions=ARN_EXCEPTIONS,
            **_arn_context(services.default_cmp08_arn_form()),
        )

    action = request.form.get("action", "save")
    if action == "confirm_password":
        pending = session.get(PENDING_CMP08_ARN)
        if not pending:
            flash("No pending update found. Please try again.", "error")
            return redirect(url_for("cmp08.update_arn"))

        form_data = pending_form(PENDING_CMP08_ARN, services.default_cmp08_arn_form())
        if admin_password_matches(request.form.get("admin_password", "")):
            result = services.update_cmp08_arn_with_password(
                form_data["gst_no"],
                form_data["quarter"],
                form_data["arn_no"],
                form_data["filing_date"],
            )
            clear_pending(PENDING_CMP08_ARN)
            if result["success"]:
                flash(result["message"], "success")
                return redirect(url_for("cmp08.update_arn"))
            flash(result["message"], "error")
            return render_template(
                "cmp08/arn.html",
                arn_exceptions=ARN_EXCEPTIONS,
                **_arn_context(form_data),
            )

        return render_template(
            "cmp08/arn.html",
            arn_exceptions=ARN_EXCEPTIONS,
            **_arn_context(form_data, show_password_modal=True, modal_error="Incorrect password"),
        )

    form_data = merged_form(services.default_cmp08_arn_form(), request.form)
    result = services.update_cmp08_arn(
        form_data["gst_no"],
        form_data["quarter"],
        form_data["arn_no"],
        form_data["filing_date"],
    )
    if result["requires_password"]:
        session[PENDING_CMP08_ARN] = form_data
        return render_template(
            "cmp08/arn.html",
            arn_exceptions=ARN_EXCEPTIONS,
            **_arn_context(form_data, show_password_modal=True),
        )
    if result["success"]:
        flash(result["message"], "success")
        return redirect(url_for("cmp08.update_arn"))
    flash(result["message"], "error")
    return render_template(
        "cmp08/arn.html",
        arn_exceptions=ARN_EXCEPTIONS,
        **_arn_context(form_data),
    )
