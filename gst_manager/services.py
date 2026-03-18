from __future__ import annotations

from typing import Any

from sqlalchemy import asc, desc, func, select

from gst_manager.constants import ARN_EXCEPTIONS, FORM_3B_EXCEPTIONS
from gst_manager.db import session_scope
from gst_manager.models import CMP08, GSTR1Form3B, GSTR4, GSTR99C
from gst_manager.utils import (
    generate_months_list,
    generate_quarters_list,
    get_month_range,
    get_quarter_range,
    is_valid_arn,
)


MASTER_FIELDS = (
    "name",
    "gst_no",
    "user_id",
    "password",
    "concern_person",
    "contact_no",
    "email_id",
    "periodicity",
)


def _normalized_value(value: str | None) -> str:
    return (value or "").strip()


def _lower_match(column, value: str):
    return func.lower(column) == _normalized_value(value).lower()


def _missing_required(data: dict[str, Any], keys: tuple[str, ...]) -> bool:
    return any(not _normalized_value(str(data.get(key, ""))) for key in keys)


def _master_payload(data: dict[str, Any]) -> dict[str, str]:
    return {field: _normalized_value(data.get(field)) for field in MASTER_FIELDS}


def _first_row(session, statement):
    return session.execute(statement).scalars().first()


def _all_rows(session, statement):
    return session.execute(statement).scalars().all()


def _master_data_from_row(row) -> dict[str, str]:
    return {
        "name": row.name,
        "gst_no": row.gst_no,
        "user_id": row.user_id,
        "password": row.password,
        "concern_person": row.concern_person,
        "contact_no": row.contact_no,
        "email_id": row.email_id,
        "periodicity": row.periodicity,
    }


def _apply_master_payload(row, payload: dict[str, str]) -> None:
    row.name = payload["name"]
    row.gst_no = payload["gst_no"]
    row.user_id = payload["user_id"]
    row.password = payload["password"]
    row.concern_person = payload["concern_person"]
    row.contact_no = payload["contact_no"]
    row.email_id = payload["email_id"]
    row.periodicity = payload["periodicity"]


def get_dashboard_stats() -> dict[str, int]:
    with session_scope() as session:
        return {
            "gstr1_count": session.scalar(select(func.count()).select_from(GSTR1Form3B)) or 0,
            "gstr9_count": session.scalar(select(func.count()).select_from(GSTR99C)) or 0,
            "cmp08_count": session.scalar(select(func.count()).select_from(CMP08)) or 0,
            "gstr4_count": session.scalar(select(func.count()).select_from(GSTR4)) or 0,
        }


def fetch_gstr1_data():
    with session_scope() as session:
        return _all_rows(session, select(GSTR1Form3B).order_by(desc(GSTR1Form3B.created_at)))


def fetch_gstr9_data():
    with session_scope() as session:
        return _all_rows(session, select(GSTR99C).order_by(desc(GSTR99C.created_at)))


def fetch_cmp08_data():
    with session_scope() as session:
        return _all_rows(session, select(CMP08).order_by(desc(CMP08.created_at)))


def fetch_gstr4_data():
    with session_scope() as session:
        return _all_rows(session, select(GSTR4).order_by(desc(GSTR4.created_at)))


def add_new_data_to_gstr1(form_data: dict[str, Any]) -> dict[str, Any]:
    required_fields = (
        "name",
        "gst_no",
        "user_id",
        "password",
        "concern_person",
        "contact_no",
        "email_id",
        "periodicity",
        "start_month",
        "end_month",
    )
    if _missing_required(form_data, required_fields):
        return {
            "success": False,
            "message": "Please fill all fields.",
            "gstr1_added": False,
            "gstr9_added": False,
        }

    month_list = get_month_range(form_data["start_month"], form_data["end_month"])
    if not month_list:
        return {
            "success": False,
            "message": "Invalid From/To month format.",
            "gstr1_added": False,
            "gstr9_added": False,
        }

    payload = _master_payload(form_data)
    gstr1_added = False
    gstr9_added = False

    with session_scope() as session:
        existing_gstr1 = _first_row(
            session,
            select(GSTR1Form3B.id).where(GSTR1Form3B.gst_no == payload["gst_no"]),
        )
        existing_gstr9 = _first_row(
            session,
            select(GSTR99C.id).where(GSTR99C.gst_no == payload["gst_no"]),
        )

        if not existing_gstr1:
            session.add_all([GSTR1Form3B(month=month, **payload) for month in month_list])
            session.flush()
            gstr1_added = True

        if not existing_gstr9:
            session.add(GSTR99C(**payload))
            session.flush()
            gstr9_added = True

    if gstr1_added and gstr9_added:
        return {
            "success": True,
            "message": "New data entered successfully in both sheets.",
            "gstr1_added": True,
            "gstr9_added": True,
        }
    if gstr1_added:
        return {
            "success": True,
            "message": "Data entered in GSTR1 & Form 3B only. GST No. already exists in GSTR9.",
            "gstr1_added": True,
            "gstr9_added": False,
        }
    if gstr9_added:
        return {
            "success": True,
            "message": "Data entered in GSTR9 & 9C only. GST No. already exists in GSTR1.",
            "gstr1_added": False,
            "gstr9_added": True,
        }
    return {
        "success": False,
        "message": "This GST No. already exists in both sheets.",
        "gstr1_added": False,
        "gstr9_added": False,
    }


def add_new_data_to_cmp08(form_data: dict[str, Any]) -> dict[str, Any]:
    required_fields = (
        "name",
        "gst_no",
        "user_id",
        "password",
        "concern_person",
        "contact_no",
        "email_id",
        "periodicity",
        "start_quarter",
        "end_quarter",
    )
    if _missing_required(form_data, required_fields):
        return {
            "success": False,
            "message": "Please fill all fields.",
            "cmp08_added": False,
            "gstr4_added": False,
        }

    quarter_list = get_quarter_range(form_data["start_quarter"], form_data["end_quarter"])
    if not quarter_list:
        return {
            "success": False,
            "message": "Invalid quarter format.",
            "cmp08_added": False,
            "gstr4_added": False,
        }

    payload = _master_payload(form_data)
    cmp08_added = False
    gstr4_added = False

    with session_scope() as session:
        existing_cmp08 = _first_row(session, select(CMP08.id).where(CMP08.gst_no == payload["gst_no"]))
        existing_gstr4 = _first_row(session, select(GSTR4.id).where(GSTR4.gst_no == payload["gst_no"]))

        if not existing_cmp08:
            session.add_all([CMP08(quarter=quarter, **payload) for quarter in quarter_list])
            session.flush()
            cmp08_added = True

        if not existing_gstr4:
            session.add(GSTR4(**payload))
            session.flush()
            gstr4_added = True

    if cmp08_added and gstr4_added:
        return {
            "success": True,
            "message": "New data entered successfully in both sheets.",
            "cmp08_added": True,
            "gstr4_added": True,
        }
    if cmp08_added:
        return {
            "success": True,
            "message": "Data entered in CMP-08 only. GSTIN already exists in GSTR4.",
            "cmp08_added": True,
            "gstr4_added": False,
        }
    if gstr4_added:
        return {
            "success": True,
            "message": "Data entered in GSTR4 only. GSTIN already exists in CMP-08.",
            "cmp08_added": False,
            "gstr4_added": True,
        }
    return {
        "success": False,
        "message": "This GSTIN already exists in both sheets.",
        "cmp08_added": False,
        "gstr4_added": False,
    }


def search_master_data(gst_no: str) -> dict[str, Any]:
    gst_no = _normalized_value(gst_no)
    if not gst_no:
        return {"success": False, "data": None, "message": "Please enter a GST number."}

    with session_scope() as session:
        gstr1_row = _first_row(session, select(GSTR1Form3B).where(_lower_match(GSTR1Form3B.gst_no, gst_no)))
        if gstr1_row:
            return {"success": True, "data": _master_data_from_row(gstr1_row), "message": "Data found."}

        gstr9_row = _first_row(session, select(GSTR99C).where(_lower_match(GSTR99C.gst_no, gst_no)))
        if gstr9_row:
            return {"success": True, "data": _master_data_from_row(gstr9_row), "message": "Data found."}

    return {"success": False, "data": None, "message": "GST number not found in either sheet."}


def search_cmp08_data(gst_no: str) -> dict[str, Any]:
    gst_no = _normalized_value(gst_no)
    if not gst_no:
        return {"success": False, "data": None, "message": "Please enter a GST number."}

    with session_scope() as session:
        cmp08_row = _first_row(session, select(CMP08).where(_lower_match(CMP08.gst_no, gst_no)))
        if cmp08_row:
            return {"success": True, "data": _master_data_from_row(cmp08_row), "message": "Data found."}

        gstr4_row = _first_row(session, select(GSTR4).where(_lower_match(GSTR4.gst_no, gst_no)))
        if gstr4_row:
            return {"success": True, "data": _master_data_from_row(gstr4_row), "message": "Data found."}

    return {
        "success": False,
        "data": None,
        "message": "GST number not found in CMP-08 or GSTR4 sheets.",
    }


def update_master_data(form_data: dict[str, Any]) -> dict[str, Any]:
    payload = _master_payload(form_data)
    if not payload["gst_no"]:
        return {"success": False, "message": "Please enter a GST number."}

    match_found = False
    with session_scope() as session:
        gstr1_rows = _all_rows(session, select(GSTR1Form3B).where(_lower_match(GSTR1Form3B.gst_no, payload["gst_no"])))
        for row in gstr1_rows:
            _apply_master_payload(row, payload)
            match_found = True

        gstr9_rows = _all_rows(session, select(GSTR99C).where(_lower_match(GSTR99C.gst_no, payload["gst_no"])))
        for row in gstr9_rows:
            _apply_master_payload(row, payload)
            match_found = True

    if match_found:
        return {"success": True, "message": "Data updated successfully."}
    return {"success": False, "message": "GST number not found in either sheet."}


def update_cmp08_data(form_data: dict[str, Any]) -> dict[str, Any]:
    payload = _master_payload(form_data)
    if not payload["gst_no"]:
        return {"success": False, "message": "Please enter a GST number."}

    match_found = False
    with session_scope() as session:
        cmp08_rows = _all_rows(session, select(CMP08).where(_lower_match(CMP08.gst_no, payload["gst_no"])))
        for row in cmp08_rows:
            _apply_master_payload(row, payload)
            match_found = True

        gstr4_rows = _all_rows(session, select(GSTR4).where(_lower_match(GSTR4.gst_no, payload["gst_no"])))
        for row in gstr4_rows:
            _apply_master_payload(row, payload)
            match_found = True

    if match_found:
        return {"success": True, "message": "Data updated successfully."}
    return {"success": False, "message": "GST number not found in CMP-08 or GSTR4 for update."}


def update_gstr1_arn(gst_no: str, month: str, arn_no: str, filing_date: str) -> dict[str, Any]:
    gst_no = _normalized_value(gst_no)
    month = _normalized_value(month)
    arn_no = _normalized_value(arn_no)
    filing_date = _normalized_value(filing_date)

    if not all([gst_no, month, arn_no, filing_date]):
        return {"success": False, "message": "Please fill all fields.", "requires_password": False}
    if not is_valid_arn(arn_no):
        return {"success": False, "message": "ARN No. is not valid.", "requires_password": False}

    with session_scope() as session:
        gst_exists = _first_row(session, select(GSTR1Form3B.id).where(_lower_match(GSTR1Form3B.gst_no, gst_no)))
        if not gst_exists:
            return {"success": False, "message": "This GST No. does not exist.", "requires_password": False}

        if arn_no not in ARN_EXCEPTIONS:
            duplicate = _first_row(session, select(GSTR1Form3B.id).where(GSTR1Form3B.gstr1_arn_no == arn_no))
            if duplicate:
                return {"success": False, "message": "This ARN number already exists in the ARN Sheet.", "requires_password": False}

        row = _first_row(
            session,
            select(GSTR1Form3B).where(_lower_match(GSTR1Form3B.gst_no, gst_no), GSTR1Form3B.month == month),
        )
        if not row:
            return {"success": False, "message": "Matching GST No. and Month not found.", "requires_password": False}
        if row.gstr1_arn_no and row.gstr1_filing_date:
            return {"success": False, "message": "Data already exists. Password required.", "requires_password": True}

        row.gstr1_arn_no = arn_no
        row.gstr1_filing_date = filing_date
        return {"success": True, "message": "Data has been saved successfully.", "requires_password": False}


def update_gstr1_arn_with_password(gst_no: str, month: str, arn_no: str, filing_date: str) -> dict[str, Any]:
    with session_scope() as session:
        row = _first_row(
            session,
            select(GSTR1Form3B).where(_lower_match(GSTR1Form3B.gst_no, gst_no), GSTR1Form3B.month == month),
        )
        if not row:
            return {"success": False, "message": "Record not found."}
        row.gstr1_arn_no = _normalized_value(arn_no)
        row.gstr1_filing_date = _normalized_value(filing_date)
        return {"success": True, "message": "Data has been saved successfully."}


def update_form3b_arn(gst_no: str, month: str, arn_no: str, filing_date: str) -> dict[str, Any]:
    gst_no = _normalized_value(gst_no)
    month = _normalized_value(month)
    arn_no = _normalized_value(arn_no)
    filing_date = _normalized_value(filing_date)

    if not all([gst_no, month, arn_no, filing_date]):
        return {"success": False, "message": "Please fill all fields.", "requires_password": False}
    if not is_valid_arn(arn_no, FORM_3B_EXCEPTIONS):
        return {"success": False, "message": "ARN No. is not valid.", "requires_password": False}

    with session_scope() as session:
        row = _first_row(
            session,
            select(GSTR1Form3B).where(_lower_match(GSTR1Form3B.gst_no, gst_no), GSTR1Form3B.month == month),
        )
        if not row:
            return {"success": False, "message": "This GST No. does not exist.", "requires_password": False}

        if arn_no not in FORM_3B_EXCEPTIONS:
            duplicate = _first_row(session, select(GSTR1Form3B.id).where(GSTR1Form3B.form3b_arn_no == arn_no))
            if duplicate:
                return {"success": False, "message": "This ARN number already exists in the ARN Sheet.", "requires_password": False}

        if row.form3b_arn_no and row.form3b_filing_date:
            return {"success": False, "message": "Data already exists. Password required.", "requires_password": True}

        row.form3b_arn_no = arn_no
        row.form3b_filing_date = filing_date
        return {"success": True, "message": "Data has been saved successfully.", "requires_password": False}


def update_form3b_arn_with_password(gst_no: str, month: str, arn_no: str, filing_date: str) -> dict[str, Any]:
    with session_scope() as session:
        row = _first_row(
            session,
            select(GSTR1Form3B).where(_lower_match(GSTR1Form3B.gst_no, gst_no), GSTR1Form3B.month == month),
        )
        if not row:
            return {"success": False, "message": "Record not found."}
        row.form3b_arn_no = _normalized_value(arn_no)
        row.form3b_filing_date = _normalized_value(filing_date)
        return {"success": True, "message": "Data has been saved successfully."}


def update_cmp08_arn(gst_no: str, quarter: str, arn_no: str, filing_date: str) -> dict[str, Any]:
    gst_no = _normalized_value(gst_no)
    quarter = _normalized_value(quarter)
    arn_no = _normalized_value(arn_no)
    filing_date = _normalized_value(filing_date)

    if not all([gst_no, quarter, arn_no, filing_date]):
        return {"success": False, "message": "Please fill all fields.", "requires_password": False}
    if not is_valid_arn(arn_no):
        return {"success": False, "message": "ARN No. is not valid.", "requires_password": False}

    with session_scope() as session:
        if arn_no not in ARN_EXCEPTIONS:
            duplicate = _first_row(session, select(CMP08.id).where(CMP08.cmp08_arn_no == arn_no))
            if duplicate:
                return {"success": False, "message": "This ARN number already exists in the ARN Sheet.", "requires_password": False}

        gst_exists = _first_row(session, select(CMP08.id).where(_lower_match(CMP08.gst_no, gst_no)))
        if not gst_exists:
            return {"success": False, "message": "This GST No. does not exist.", "requires_password": False}

        row = _first_row(session, select(CMP08).where(_lower_match(CMP08.gst_no, gst_no), CMP08.quarter == quarter))
        if not row:
            return {"success": False, "message": "Quarter does not match for this GST No.", "requires_password": False}
        if row.cmp08_arn_no and row.cmp08_filing_date:
            return {"success": False, "message": "Data already exists. Password required.", "requires_password": True}

        row.cmp08_arn_no = arn_no
        row.cmp08_filing_date = filing_date
        return {"success": True, "message": "Data has been saved successfully.", "requires_password": False}


def update_cmp08_arn_with_password(gst_no: str, quarter: str, arn_no: str, filing_date: str) -> dict[str, Any]:
    with session_scope() as session:
        row = _first_row(session, select(CMP08).where(_lower_match(CMP08.gst_no, gst_no), CMP08.quarter == quarter))
        if not row:
            return {"success": False, "message": "Record not found."}
        row.cmp08_arn_no = _normalized_value(arn_no)
        row.cmp08_filing_date = _normalized_value(filing_date)
        return {"success": True, "message": "Data has been saved successfully."}


def update_gstr9_arn(
    gst_no: str,
    gstr9_arn_no: str | None,
    gstr9_filing_date: str | None,
    gstr9c_arn_no: str | None,
    gstr9c_filing_date: str | None,
) -> dict[str, Any]:
    gst_no = _normalized_value(gst_no)
    gstr9_arn_no = _normalized_value(gstr9_arn_no)
    gstr9_filing_date = _normalized_value(gstr9_filing_date)
    gstr9c_arn_no = _normalized_value(gstr9c_arn_no)
    gstr9c_filing_date = _normalized_value(gstr9c_filing_date)

    if not gst_no:
        return {
            "success": False,
            "message": "Please enter GST No.",
            "requires_password": False,
            "requires_password_for": None,
        }

    with session_scope() as session:
        row = _first_row(session, select(GSTR99C).where(_lower_match(GSTR99C.gst_no, gst_no)))
        if not row:
            return {
                "success": False,
                "message": "This GST No. does not exist.",
                "requires_password": False,
                "requires_password_for": None,
            }

        requires_password_for = None
        pending_updates: dict[str, str] = {}

        if gstr9_arn_no or gstr9_filing_date:
            if not gstr9_arn_no or not gstr9_filing_date:
                return {
                    "success": False,
                    "message": "Both GSTR-9 ARN No. and Filing Date are required.",
                    "requires_password": False,
                    "requires_password_for": None,
                }
            if not is_valid_arn(gstr9_arn_no):
                return {
                    "success": False,
                    "message": "ARN No. for GSTR-9 is not valid.",
                    "requires_password": False,
                    "requires_password_for": None,
                }
            if gstr9_arn_no not in ARN_EXCEPTIONS:
                duplicate = _first_row(
                    session,
                    select(GSTR99C.id).where(
                        GSTR99C.gstr9_arn_no == gstr9_arn_no,
                        GSTR99C.id != row.id,
                    ),
                )
                if duplicate:
                    return {
                        "success": False,
                        "message": "GSTR-9 ARN number already exists.",
                        "requires_password": False,
                        "requires_password_for": None,
                    }
            if row.gstr9_arn_no and row.gstr9_filing_date:
                requires_password_for = "gstr9"
            else:
                pending_updates["gstr9_arn_no"] = gstr9_arn_no
                pending_updates["gstr9_filing_date"] = gstr9_filing_date

        if gstr9c_arn_no or gstr9c_filing_date:
            if not gstr9c_arn_no or not gstr9c_filing_date:
                return {
                    "success": False,
                    "message": "Both GSTR-9C ARN No. and Filing Date are required.",
                    "requires_password": False,
                    "requires_password_for": None,
                }
            if not is_valid_arn(gstr9c_arn_no):
                return {
                    "success": False,
                    "message": "ARN No. for GSTR-9C is not valid.",
                    "requires_password": False,
                    "requires_password_for": None,
                }
            if gstr9c_arn_no not in ARN_EXCEPTIONS:
                duplicate = _first_row(
                    session,
                    select(GSTR99C.id).where(
                        GSTR99C.gstr9c_arn_no == gstr9c_arn_no,
                        GSTR99C.id != row.id,
                    ),
                )
                if duplicate:
                    return {
                        "success": False,
                        "message": "GSTR-9C ARN number already exists.",
                        "requires_password": False,
                        "requires_password_for": None,
                    }
            if row.gstr9c_arn_no and row.gstr9c_filing_date:
                requires_password_for = "both" if requires_password_for == "gstr9" else "gstr9c"
            else:
                pending_updates["gstr9c_arn_no"] = gstr9c_arn_no
                pending_updates["gstr9c_filing_date"] = gstr9c_filing_date

        if requires_password_for:
            return {
                "success": False,
                "message": "Existing data found. Password required.",
                "requires_password": True,
                "requires_password_for": requires_password_for,
            }

        if not any([gstr9_arn_no, gstr9_filing_date, gstr9c_arn_no, gstr9c_filing_date]):
            return {
                "success": False,
                "message": "Please enter data for either GSTR-9 or GSTR-9C.",
                "requires_password": False,
                "requires_password_for": None,
            }

        for key, value in pending_updates.items():
            setattr(row, key, value)

        return {
            "success": True,
            "message": "Data has been saved successfully.",
            "requires_password": False,
            "requires_password_for": None,
        }


def update_gstr9_arn_with_password(
    gst_no: str,
    gstr9_arn_no: str | None,
    gstr9_filing_date: str | None,
    gstr9c_arn_no: str | None,
    gstr9c_filing_date: str | None,
) -> dict[str, Any]:
    with session_scope() as session:
        row = _first_row(session, select(GSTR99C).where(_lower_match(GSTR99C.gst_no, gst_no)))
        if not row:
            return {"success": False, "message": "Record not found."}

        if _normalized_value(gstr9_arn_no):
            row.gstr9_arn_no = _normalized_value(gstr9_arn_no)
        if _normalized_value(gstr9_filing_date):
            row.gstr9_filing_date = _normalized_value(gstr9_filing_date)
        if _normalized_value(gstr9c_arn_no):
            row.gstr9c_arn_no = _normalized_value(gstr9c_arn_no)
        if _normalized_value(gstr9c_filing_date):
            row.gstr9c_filing_date = _normalized_value(gstr9c_filing_date)

        return {"success": True, "message": "Data has been saved successfully."}


def update_gstr4_arn(gst_no: str, arn_no: str, filing_date: str) -> dict[str, Any]:
    gst_no = _normalized_value(gst_no)
    arn_no = _normalized_value(arn_no)
    filing_date = _normalized_value(filing_date)

    if not gst_no:
        return {"success": False, "message": "Please enter GST No.", "requires_password": False}
    if not is_valid_arn(arn_no):
        return {"success": False, "message": "ARN No. is not valid.", "requires_password": False}

    with session_scope() as session:
        row = _first_row(session, select(GSTR4).where(_lower_match(GSTR4.gst_no, gst_no)))
        if not row:
            return {
                "success": False,
                "message": "This GST No. does not exist.",
                "requires_password": False,
            }

        if arn_no not in ARN_EXCEPTIONS:
            duplicate = _first_row(
                session,
                select(GSTR4.id).where(GSTR4.gstr4_arn_no == arn_no, GSTR4.id != row.id),
            )
            if duplicate:
                return {
                    "success": False,
                    "message": "This ARN number already exists in the ARN Sheet.",
                    "requires_password": False,
                }

        if row.gstr4_arn_no or row.gstr4_filing_date:
            return {
                "success": False,
                "message": "Data already exists. Password required.",
                "requires_password": True,
            }

        row.gstr4_arn_no = arn_no
        row.gstr4_filing_date = filing_date
        return {
            "success": True,
            "message": "Data has been saved successfully.",
            "requires_password": False,
        }


def update_gstr4_arn_with_password(gst_no: str, arn_no: str, filing_date: str) -> dict[str, Any]:
    with session_scope() as session:
        row = _first_row(session, select(GSTR4).where(_lower_match(GSTR4.gst_no, gst_no)))
        if not row:
            return {"success": False, "message": "Record not found."}
        row.gstr4_arn_no = _normalized_value(arn_no)
        row.gstr4_filing_date = _normalized_value(filing_date)
        return {"success": True, "message": "Data has been saved successfully."}


def get_months_for_gst(gst_no: str) -> list[str]:
    gst_no = _normalized_value(gst_no)
    if not gst_no:
        return []
    with session_scope() as session:
        values = session.execute(
            select(GSTR1Form3B.month)
            .where(_lower_match(GSTR1Form3B.gst_no, gst_no))
            .order_by(asc(GSTR1Form3B.month))
        ).scalars()
        return list(values)


def get_quarters_for_gst(gst_no: str) -> list[str]:
    gst_no = _normalized_value(gst_no)
    if not gst_no:
        return []
    with session_scope() as session:
        values = session.execute(
            select(CMP08.quarter)
            .where(_lower_match(CMP08.gst_no, gst_no))
            .order_by(asc(CMP08.quarter))
        ).scalars()
        return list(values)


def default_master_form() -> dict[str, str]:
    return {
        "name": "",
        "gst_no": "",
        "user_id": "",
        "password": "",
        "concern_person": "",
        "contact_no": "",
        "email_id": "",
        "periodicity": "Monthly",
        "start_month": "",
        "end_month": "",
    }


def default_cmp08_form() -> dict[str, str]:
    return {
        "name": "",
        "gst_no": "",
        "user_id": "",
        "password": "",
        "concern_person": "",
        "contact_no": "",
        "email_id": "",
        "periodicity": "Quarterly",
        "start_quarter": "",
        "end_quarter": "",
    }


def default_search_form(periodicity: str = "") -> dict[str, str]:
    return {
        "name": "",
        "gst_no": "",
        "user_id": "",
        "password": "",
        "concern_person": "",
        "contact_no": "",
        "email_id": "",
        "periodicity": periodicity,
    }


def default_gstr1_arn_form() -> dict[str, str]:
    return {"gst_no": "", "month": "", "arn_no": "", "filing_date": ""}


def default_cmp08_arn_form() -> dict[str, str]:
    return {"gst_no": "", "quarter": "", "arn_no": "", "filing_date": ""}


def default_gstr9_arn_form() -> dict[str, str]:
    return {
        "gst_no": "",
        "gstr9_arn_no": "",
        "gstr9_filing_date": "",
        "gstr9c_arn_no": "",
        "gstr9c_filing_date": "",
    }


def default_gstr4_arn_form() -> dict[str, str]:
    return {"gst_no": "", "arn_no": "", "filing_date": ""}


def month_options() -> list[str]:
    return generate_months_list(2020, 10)


def quarter_options() -> list[str]:
    return generate_quarters_list(2020, 10)
