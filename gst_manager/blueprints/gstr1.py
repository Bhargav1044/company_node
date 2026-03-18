from flask import Blueprint, flash, redirect, render_template, request, session, url_for

from gst_manager import services
from gst_manager.constants import ARN_EXCEPTIONS, FORM_3B_EXCEPTIONS
from gst_manager.route_utils import admin_password_matches, clear_pending, merged_form, pending_form


bp = Blueprint("gstr1", __name__, url_prefix="/gstr1")

PENDING_GSTR1_ARN = "pending_gstr1_arn"
PENDING_FORM3B_ARN = "pending_form3b_arn"


def _table_context():
    return {"rows": services.fetch_gstr1_data()}


def _arn_context(form_data: dict, show_password_modal: bool = False, modal_error: str = ""):
    available_months = services.get_months_for_gst(form_data.get("gst_no", "")) if form_data.get("gst_no") else []
    return {
        "form_data": form_data,
        "all_months": services.month_options(),
        "available_months": available_months,
        "show_password_modal": show_password_modal,
        "modal_error": modal_error,
        **_table_context(),
    }


@bp.route("/add", methods=["GET", "POST"])
def add_data():
    form_data = services.default_master_form()
    if request.method == "POST":
        form_data = merged_form(services.default_master_form(), request.form)
        result = services.add_new_data_to_gstr1(form_data)
        if result["success"]:
            flash(result["message"], "success")
            return redirect(url_for("gstr1.add_data"))
        flash(result["message"], "error")

    return render_template(
        "gstr1/add.html",
        form_data=form_data,
        all_months=services.month_options(),
        **_table_context(),
    )


@bp.route("/search", methods=["GET", "POST"])
def search_update():
    form_data = services.default_search_form()
    search_gst = ""
    data_found = False

    if request.method == "POST":
        action = request.form.get("action", "search")
        if action == "search":
            search_gst = request.form.get("search_gst", "").strip()
            result = services.search_master_data(search_gst)
            if result["success"] and result["data"]:
                form_data = merged_form(services.default_search_form(), result["data"])
                data_found = True
                flash("Data found", "success")
            else:
                flash(result["message"], "error")
        elif action == "update":
            form_data = merged_form(services.default_search_form(), request.form)
            search_gst = form_data["gst_no"]
            data_found = True
            result = services.update_master_data(form_data)
            if result["success"]:
                flash(result["message"], "success")
                return redirect(url_for("gstr1.search_update"))
            flash(result["message"], "error")

    return render_template(
        "gstr1/search.html",
        form_data=form_data,
        search_gst=search_gst,
        data_found=data_found,
        **_table_context(),
    )


@bp.get("/view")
def view_data():
    clear_pending(PENDING_GSTR1_ARN)
    clear_pending(PENDING_FORM3B_ARN)
    return render_template("gstr1/view.html", **_table_context())


@bp.route("/arn", methods=["GET", "POST"])
def update_gstr1_arn():
    if request.method == "GET":
        clear_pending(PENDING_GSTR1_ARN)
        return render_template(
            "gstr1/arn.html",
            arn_exceptions=ARN_EXCEPTIONS,
            **_arn_context(services.default_gstr1_arn_form()),
        )

    action = request.form.get("action", "save")
    if action == "confirm_password":
        pending = session.get(PENDING_GSTR1_ARN)
        if not pending:
            flash("No pending update found. Please try again.", "error")
            return redirect(url_for("gstr1.update_gstr1_arn"))

        form_data = pending_form(PENDING_GSTR1_ARN, services.default_gstr1_arn_form())
        if admin_password_matches(request.form.get("admin_password", "")):
            result = services.update_gstr1_arn_with_password(
                form_data["gst_no"],
                form_data["month"],
                form_data["arn_no"],
                form_data["filing_date"],
            )
            clear_pending(PENDING_GSTR1_ARN)
            if result["success"]:
                flash(result["message"], "success")
                return redirect(url_for("gstr1.update_gstr1_arn"))
            flash(result["message"], "error")
            return render_template(
                "gstr1/arn.html",
                arn_exceptions=ARN_EXCEPTIONS,
                **_arn_context(form_data),
            )

        return render_template(
            "gstr1/arn.html",
            arn_exceptions=ARN_EXCEPTIONS,
            **_arn_context(form_data, show_password_modal=True, modal_error="Incorrect password"),
        )

    form_data = merged_form(services.default_gstr1_arn_form(), request.form)
    result = services.update_gstr1_arn(
        form_data["gst_no"],
        form_data["month"],
        form_data["arn_no"],
        form_data["filing_date"],
    )
    if result["requires_password"]:
        session[PENDING_GSTR1_ARN] = form_data
        return render_template(
            "gstr1/arn.html",
            arn_exceptions=ARN_EXCEPTIONS,
            **_arn_context(form_data, show_password_modal=True),
        )
    if result["success"]:
        flash(result["message"], "success")
        return redirect(url_for("gstr1.update_gstr1_arn"))
    flash(result["message"], "error")
    return render_template(
        "gstr1/arn.html",
        arn_exceptions=ARN_EXCEPTIONS,
        **_arn_context(form_data),
    )


@bp.route("/form3b", methods=["GET", "POST"])
def update_form3b_arn():
    if request.method == "GET":
        clear_pending(PENDING_FORM3B_ARN)
        return render_template(
            "gstr1/form3b.html",
            arn_exceptions=FORM_3B_EXCEPTIONS,
            **_arn_context(services.default_gstr1_arn_form()),
        )

    action = request.form.get("action", "save")
    if action == "confirm_password":
        pending = session.get(PENDING_FORM3B_ARN)
        if not pending:
            flash("No pending update found. Please try again.", "error")
            return redirect(url_for("gstr1.update_form3b_arn"))

        form_data = pending_form(PENDING_FORM3B_ARN, services.default_gstr1_arn_form())
        if admin_password_matches(request.form.get("admin_password", "")):
            result = services.update_form3b_arn_with_password(
                form_data["gst_no"],
                form_data["month"],
                form_data["arn_no"],
                form_data["filing_date"],
            )
            clear_pending(PENDING_FORM3B_ARN)
            if result["success"]:
                flash(result["message"], "success")
                return redirect(url_for("gstr1.update_form3b_arn"))
            flash(result["message"], "error")
            return render_template(
                "gstr1/form3b.html",
                arn_exceptions=FORM_3B_EXCEPTIONS,
                **_arn_context(form_data),
            )

        return render_template(
            "gstr1/form3b.html",
            arn_exceptions=FORM_3B_EXCEPTIONS,
            **_arn_context(form_data, show_password_modal=True, modal_error="Incorrect password"),
        )

    form_data = merged_form(services.default_gstr1_arn_form(), request.form)
    result = services.update_form3b_arn(
        form_data["gst_no"],
        form_data["month"],
        form_data["arn_no"],
        form_data["filing_date"],
    )
    if result["requires_password"]:
        session[PENDING_FORM3B_ARN] = form_data
        return render_template(
            "gstr1/form3b.html",
            arn_exceptions=FORM_3B_EXCEPTIONS,
            **_arn_context(form_data, show_password_modal=True),
        )
    if result["success"]:
        flash(result["message"], "success")
        return redirect(url_for("gstr1.update_form3b_arn"))
    flash(result["message"], "error")
    return render_template(
        "gstr1/form3b.html",
        arn_exceptions=FORM_3B_EXCEPTIONS,
        **_arn_context(form_data),
    )
