from flask import Blueprint, flash, redirect, render_template, request, session, url_for

from gst_manager import services
from gst_manager.constants import ARN_EXCEPTIONS
from gst_manager.route_utils import admin_password_matches, clear_pending, merged_form, pending_form


bp = Blueprint("gstr9", __name__, url_prefix="/gstr9")

PENDING_GSTR9_ARN = "pending_gstr9_arn"


def _table_context():
    return {"rows": services.fetch_gstr9_data()}


@bp.route("/arn", methods=["GET", "POST"])
def update_arn():
    if request.method == "GET":
        clear_pending(PENDING_GSTR9_ARN)
        return render_template(
            "gstr9/arn.html",
            form_data=services.default_gstr9_arn_form(),
            arn_exceptions=ARN_EXCEPTIONS,
            show_password_modal=False,
            modal_error="",
            **_table_context(),
        )

    action = request.form.get("action", "save")
    if action == "confirm_password":
        pending = session.get(PENDING_GSTR9_ARN)
        if not pending:
            flash("No pending update found. Please try again.", "error")
            return redirect(url_for("gstr9.update_arn"))

        form_data = pending_form(PENDING_GSTR9_ARN, services.default_gstr9_arn_form())
        if admin_password_matches(request.form.get("admin_password", "")):
            result = services.update_gstr9_arn_with_password(
                form_data["gst_no"],
                form_data["gstr9_arn_no"],
                form_data["gstr9_filing_date"],
                form_data["gstr9c_arn_no"],
                form_data["gstr9c_filing_date"],
            )
            clear_pending(PENDING_GSTR9_ARN)
            if result["success"]:
                flash(result["message"], "success")
                return redirect(url_for("gstr9.update_arn"))
            flash(result["message"], "error")
        else:
            return render_template(
                "gstr9/arn.html",
                form_data=form_data,
                arn_exceptions=ARN_EXCEPTIONS,
                show_password_modal=True,
                modal_error="Incorrect password",
                **_table_context(),
            )

        return render_template(
            "gstr9/arn.html",
            form_data=form_data,
            arn_exceptions=ARN_EXCEPTIONS,
            show_password_modal=False,
            modal_error="",
            **_table_context(),
        )

    form_data = merged_form(services.default_gstr9_arn_form(), request.form)
    result = services.update_gstr9_arn(
        form_data["gst_no"],
        form_data["gstr9_arn_no"],
        form_data["gstr9_filing_date"],
        form_data["gstr9c_arn_no"],
        form_data["gstr9c_filing_date"],
    )
    if result["requires_password"]:
        session[PENDING_GSTR9_ARN] = form_data
        return render_template(
            "gstr9/arn.html",
            form_data=form_data,
            arn_exceptions=ARN_EXCEPTIONS,
            show_password_modal=True,
            modal_error="",
            **_table_context(),
        )
    if result["success"]:
        flash(result["message"], "success")
        return redirect(url_for("gstr9.update_arn"))
    flash(result["message"], "error")
    return render_template(
        "gstr9/arn.html",
        form_data=form_data,
        arn_exceptions=ARN_EXCEPTIONS,
        show_password_modal=False,
        modal_error="",
        **_table_context(),
    )


@bp.get("/view")
def view_data():
    clear_pending(PENDING_GSTR9_ARN)
    return render_template("gstr9/view.html", **_table_context())
