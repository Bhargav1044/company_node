from gst_manager.db import session_scope
from gst_manager.models import CMP08, GSTR1Form3B, GSTR4, GSTR99C


def master_payload(gst_no: str, periodicity: str = "Monthly", name: str = "Alpha Traders") -> dict:
    return {
        "name": name,
        "gst_no": gst_no,
        "user_id": "alpha-user",
        "password": "alpha-pass",
        "concern_person": "Amit",
        "contact_no": "9999999999",
        "email_id": "alpha@example.com",
        "periodicity": periodicity,
    }


def seed_gstr1_bundle(gst_no: str = "22ABCDE1234F1Z5", month: str = "January 2025"):
    with session_scope() as session:
        session.add(GSTR1Form3B(month=month, **master_payload(gst_no)))
        session.add(GSTR99C(**master_payload(gst_no)))


def seed_cmp08_bundle(gst_no: str = "33ABCDE1234F1Z5", quarter: str = "April to June 2025"):
    with session_scope() as session:
        session.add(CMP08(quarter=quarter, **master_payload(gst_no, periodicity="Quarterly", name="Beta Traders")))
        session.add(GSTR4(**master_payload(gst_no, periodicity="Quarterly", name="Beta Traders")))
