from flask import Blueprint, flash, redirect, render_template, request, session, url_for

from gst_manager import services
from gst_manager.constants import ARN_EXCEPTIONS
from gst_manager.route_utils import admin_password_matches, clear_pending, merged_form, pending_form


bp = Blueprint("gstr4", __name__, url_prefix="/gstr4")

PENDING_GSTR4_ARN = "pending_gstr4_arn"


def _table_context():
    return {"rows": services.fetch_gstr4_data()}


@bp.route("/arn", methods=["GET", "POST"])
def update_arn():
    if request.method == "GET":
        clear_pending(PENDING_GSTR4_ARN)
        return render_template(
            "gstr4/arn.html",
            form_data=services.default_gstr4_arn_form(),
            arn_exceptions=ARN_EXCEPTIONS,
            show_password_modal=False,
            modal_error="",
            **_table_context(),
        )

    action = request.form.get("action", "save")
    if action == "confirm_password":
        pending = session.get(PENDING_GSTR4_ARN)
        if not pending:
            flash("No pending update found. Please try again.", "error")
            return redirect(url_for("gstr4.update_arn"))

        form_data = pending_form(PENDING_GSTR4_ARN, services.default_gstr4_arn_form())
        if admin_password_matches(request.form.get("admin_password", "")):
            result = services.update_gstr4_arn_with_password(
                form_data["gst_no"],
                form_data["arn_no"],
                form_data["filing_date"],
            )
            clear_pending(PENDING_GSTR4_ARN)
            if result["success"]:
                flash(result["message"], "success")
                return redirect(url_for("gstr4.update_arn"))
            flash(result["message"], "error")
        else:
            return render_template(
                "gstr4/arn.html",
                form_data=form_data,
                arn_exceptions=ARN_EXCEPTIONS,
                show_password_modal=True,
                modal_error="Incorrect password",
                **_table_context(),
            )

        return render_template(
            "gstr4/arn.html",
            form_data=form_data,
            arn_exceptions=ARN_EXCEPTIONS,
            show_password_modal=False,
            modal_error="",
            **_table_context(),
        )

    form_data = merged_form(services.default_gstr4_arn_form(), request.form)
    result = services.update_gstr4_arn(
        form_data["gst_no"],
        form_data["arn_no"],
        form_data["filing_date"],
    )
    if result["requires_password"]:
        session[PENDING_GSTR4_ARN] = form_data
        return render_template(
            "gstr4/arn.html",
            form_data=form_data,
            arn_exceptions=ARN_EXCEPTIONS,
            show_password_modal=True,
            modal_error="",
            **_table_context(),
        )
    if result["success"]:
        flash(result["message"], "success")
        return redirect(url_for("gstr4.update_arn"))
    flash(result["message"], "error")
    return render_template(
        "gstr4/arn.html",
        form_data=form_data,
        arn_exceptions=ARN_EXCEPTIONS,
        show_password_modal=False,
        modal_error="",
        **_table_context(),
    )


@bp.get("/view")
def view_data():
    clear_pending(PENDING_GSTR4_ARN)
    return render_template("gstr4/view.html", **_table_context())
