import pytest

from gst_manager import create_app
from gst_manager.db import SessionLocal, get_engine
from gst_manager.models import Base


@pytest.fixture()
def app():
    app = create_app(
        {
            "TESTING": True,
            "DATABASE_URL": "sqlite+pysqlite:///:memory:",
            "SECRET_KEY": "test-secret",
            "ADMIN_PASSWORD": "Amit",
        }
    )

    with app.app_context():
        Base.metadata.create_all(get_engine())
        yield app
        SessionLocal.remove()
        Base.metadata.drop_all(get_engine())


@pytest.fixture()
def client(app):
    return app.test_client()
