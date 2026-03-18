from sqlalchemy import select

from gst_manager import services
from gst_manager.db import session_scope
from gst_manager.models import CMP08, GSTR1Form3B, GSTR4, GSTR99C
from tests.helpers import master_payload


def test_add_new_data_to_gstr1_creates_month_rows_and_gstr9(app):
    with app.app_context():
        result = services.add_new_data_to_gstr1(
            {
                **master_payload("22AAAAA0000A1Z5"),
                "start_month": "January 2025",
                "end_month": "March 2025",
            }
        )

        assert result["success"] is True

        with session_scope() as session:
            gstr1_rows = session.execute(select(GSTR1Form3B)).scalars().all()
            gstr9_rows = session.execute(select(GSTR99C)).scalars().all()

        assert len(gstr1_rows) == 3
        assert len(gstr9_rows) == 1


def test_add_new_data_to_cmp08_creates_quarter_rows_and_gstr4(app):
    with app.app_context():
        result = services.add_new_data_to_cmp08(
            {
                **master_payload("33AAAAA0000A1Z5", periodicity="Quarterly", name="Quarter Corp"),
                "start_quarter": "April to June 2025",
                "end_quarter": "October to December 2025",
            }
        )

        assert result["success"] is True

        with session_scope() as session:
            cmp08_rows = session.execute(select(CMP08)).scalars().all()
            gstr4_rows = session.execute(select(GSTR4)).scalars().all()

        assert len(cmp08_rows) == 3
        assert len(gstr4_rows) == 1


def test_update_gstr1_arn_requires_password_then_allows_forced_update(app):
    with app.app_context():
        with session_scope() as session:
            session.add(
                GSTR1Form3B(
                    month="January 2025",
                    gstr1_arn_no="ABCDEFGHIJKLMNO",
                    gstr1_filing_date="2025-01-25",
                    **master_payload("44AAAAA0000A1Z5"),
                )
            )

        initial = services.update_gstr1_arn("44AAAAA0000A1Z5", "January 2025", "PQRSTUVWX123456", "2025-02-01")
        forced = services.update_gstr1_arn_with_password("44AAAAA0000A1Z5", "January 2025", "PQRSTUVWX123456", "2025-02-01")

        assert initial["requires_password"] is True
        assert forced["success"] is True

        with session_scope() as session:
            row = session.execute(select(GSTR1Form3B)).scalars().first()

        assert row.gstr1_arn_no == "PQRSTUVWX123456"
        assert row.gstr1_filing_date == "2025-02-01"


def test_update_gstr9_arn_does_not_partially_update_when_password_is_required(app):
    with app.app_context():
        with session_scope() as session:
            session.add(
                GSTR99C(
                    gstr9_arn_no="ABCDE12345FGHIJ",
                    gstr9_filing_date="2025-01-25",
                    **master_payload("55AAAAA0000A1Z5"),
                )
            )

        result = services.update_gstr9_arn(
            "55AAAAA0000A1Z5",
            "ZZZZZ12345FGHIJ",
            "2025-03-01",
            "YYYYY12345FGHIJ",
            "2025-03-02",
        )

        assert result["requires_password"] is True

        with session_scope() as session:
            row = session.execute(select(GSTR99C)).scalars().first()

        assert row.gstr9_arn_no == "ABCDE12345FGHIJ"
        assert row.gstr9c_arn_no is None
