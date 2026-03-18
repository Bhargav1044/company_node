import pytest
from sqlalchemy import select

from gst_manager.db import session_scope
from gst_manager.models import CMP08, GSTR1Form3B, GSTR4, GSTR99C
from tests.helpers import master_payload, seed_cmp08_bundle, seed_gstr1_bundle


@pytest.mark.parametrize(
    "route",
    [
        "/",
        "/gstr1/add",
        "/gstr1/arn",
        "/gstr1/form3b",
        "/gstr1/search",
        "/gstr1/view",
        "/gstr9/arn",
        "/gstr9/view",
        "/cmp08/add",
        "/cmp08/arn",
        "/cmp08/search",
        "/cmp08/view",
        "/gstr4/arn",
        "/gstr4/view",
    ],
)
def test_get_routes_render_successfully(client, route):
    response = client.get(route)
    assert response.status_code == 200


def test_gstr1_add_route_creates_records(client, app):
    response = client.post(
        "/gstr1/add",
        data={
            **master_payload("66AAAAA0000A1Z5"),
            "start_month": "January 2025",
            "end_month": "February 2025",
        },
        follow_redirects=True,
    )

    assert b"New data entered successfully in both sheets." in response.data

    with app.app_context():
        with session_scope() as session:
            gstr1_rows = session.execute(select(GSTR1Form3B)).scalars().all()
            gstr9_rows = session.execute(select(GSTR99C)).scalars().all()

    assert len(gstr1_rows) == 2
    assert len(gstr9_rows) == 1


def test_cmp08_add_route_creates_records(client, app):
    response = client.post(
        "/cmp08/add",
        data={
            **master_payload("77AAAAA0000A1Z5", periodicity="Quarterly", name="CMP Co"),
            "start_quarter": "April to June 2025",
            "end_quarter": "July to September 2025",
        },
        follow_redirects=True,
    )

    assert b"New data entered successfully in both sheets." in response.data

    with app.app_context():
        with session_scope() as session:
            cmp08_rows = session.execute(select(CMP08)).scalars().all()
            gstr4_rows = session.execute(select(GSTR4)).scalars().all()

    assert len(cmp08_rows) == 2
    assert len(gstr4_rows) == 1


def test_gstr1_search_and_update_route_updates_both_tables(client, app):
    with app.app_context():
        seed_gstr1_bundle("88AAAAA0000A1Z5")

    search_response = client.post("/gstr1/search", data={"action": "search", "search_gst": "88AAAAA0000A1Z5"})
    assert b"Data found" in search_response.data

    update_response = client.post(
        "/gstr1/search",
        data={
            "action": "update",
            **master_payload("88AAAAA0000A1Z5", name="Updated Name"),
        },
        follow_redirects=True,
    )
    assert b"Data updated successfully." in update_response.data

    with app.app_context():
        with session_scope() as session:
            gstr1_row = session.execute(select(GSTR1Form3B)).scalars().first()
            gstr9_row = session.execute(select(GSTR99C)).scalars().first()

    assert gstr1_row.name == "Updated Name"
    assert gstr9_row.name == "Updated Name"


def test_cmp08_search_and_update_route_updates_both_tables(client, app):
    with app.app_context():
        seed_cmp08_bundle("99AAAAA0000A1Z5")

    search_response = client.post("/cmp08/search", data={"action": "search", "search_gst": "99AAAAA0000A1Z5"})
    assert b"Data found" in search_response.data

    update_response = client.post(
        "/cmp08/search",
        data={
            "action": "update",
            **master_payload("99AAAAA0000A1Z5", periodicity="Quarterly", name="Renamed Quarterly"),
        },
        follow_redirects=True,
    )
    assert b"Data updated successfully." in update_response.data

    with app.app_context():
        with session_scope() as session:
            cmp08_row = session.execute(select(CMP08)).scalars().first()
            gstr4_row = session.execute(select(GSTR4)).scalars().first()

    assert cmp08_row.name == "Renamed Quarterly"
    assert gstr4_row.name == "Renamed Quarterly"


def test_gstr1_arn_password_flow(client, app):
    with app.app_context():
        with session_scope() as session:
            session.add(
                GSTR1Form3B(
                    month="January 2025",
                    gstr1_arn_no="AAAAA12345BBBBB",
                    gstr1_filing_date="2025-01-12",
                    **master_payload("10AAAAA0000A1Z5"),
                )
            )

    first_response = client.post(
        "/gstr1/arn",
        data={
            "action": "save",
            "gst_no": "10AAAAA0000A1Z5",
            "month": "January 2025",
            "arn_no": "CCCCC12345DDDDD",
            "filing_date": "2025-02-15",
        },
    )
    assert b"Enter the admin password" in first_response.data

    second_response = client.post(
        "/gstr1/arn",
        data={"action": "confirm_password", "admin_password": "Amit"},
        follow_redirects=True,
    )
    assert b"Data has been saved successfully." in second_response.data


def test_other_arn_routes_save_successfully(client, app):
    with app.app_context():
        seed_gstr1_bundle("11AAAAA0000A1Z5", month="March 2025")
        seed_cmp08_bundle("12AAAAA0000A1Z5", quarter="July to September 2025")
        with session_scope() as session:
            session.add(GSTR99C(**master_payload("13AAAAA0000A1Z5")))
            session.add(GSTR4(**master_payload("14AAAAA0000A1Z5", periodicity="Quarterly", name="GSTR4 Co")))

    form3b = client.post(
        "/gstr1/form3b",
        data={
            "action": "save",
            "gst_no": "11AAAAA0000A1Z5",
            "month": "March 2025",
            "arn_no": "FORMB12345ABCDE",
            "filing_date": "2025-03-20",
        },
        follow_redirects=True,
    )
    gstr9 = client.post(
        "/gstr9/arn",
        data={
            "action": "save",
            "gst_no": "13AAAAA0000A1Z5",
            "gstr9_arn_no": "GSTR912345ABCDE",
            "gstr9_filing_date": "2025-03-21",
            "gstr9c_arn_no": "",
            "gstr9c_filing_date": "",
        },
        follow_redirects=True,
    )
    cmp08 = client.post(
        "/cmp08/arn",
        data={
            "action": "save",
            "gst_no": "12AAAAA0000A1Z5",
            "quarter": "July to September 2025",
            "arn_no": "CMP0812345ABCDE",
            "filing_date": "2025-03-22",
        },
        follow_redirects=True,
    )
    gstr4 = client.post(
        "/gstr4/arn",
        data={
            "action": "save",
            "gst_no": "14AAAAA0000A1Z5",
            "arn_no": "GSTR412345ABCDE",
            "filing_date": "2025-03-23",
        },
        follow_redirects=True,
    )

    assert b"Data has been saved successfully." in form3b.data
    assert b"Data has been saved successfully." in gstr9.data
    assert b"Data has been saved successfully." in cmp08.data
    assert b"Data has been saved successfully." in gstr4.data


def test_helper_api_endpoints_return_months_and_quarters(client, app):
    with app.app_context():
        seed_gstr1_bundle("15AAAAA0000A1Z5", month="May 2025")
        seed_cmp08_bundle("16AAAAA0000A1Z5", quarter="October to December 2025")

    months = client.get("/api/gstr1/months?gst_no=15AAAAA0000A1Z5")
    quarters = client.get("/api/cmp08/quarters?gst_no=16AAAAA0000A1Z5")

    assert months.get_json() == {"months": ["May 2025"]}
    assert quarters.get_json() == {"quarters": ["October to December 2025"]}
