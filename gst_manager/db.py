from __future__ import annotations

from contextlib import contextmanager

from flask import current_app
from sqlalchemy import create_engine
from sqlalchemy.orm import scoped_session, sessionmaker
from sqlalchemy.pool import StaticPool

from gst_manager.utils import normalize_database_url


SessionLocal = scoped_session(
    sessionmaker(autoflush=False, autocommit=False, expire_on_commit=False)
)


def _engine_options(database_url: str) -> dict:
    options: dict = {"pool_pre_ping": True}
    if database_url.startswith("sqlite"):
        options["connect_args"] = {"check_same_thread": False}
        if ":memory:" in database_url:
            options["poolclass"] = StaticPool
    return options


def init_app(app) -> None:
    database_url = normalize_database_url(app.config.get("DATABASE_URL", ""))
    if not database_url:
        if app.testing:
            database_url = "sqlite+pysqlite:///:memory:"
        else:
            raise RuntimeError("DATABASE_URL is required to run GST Manager.")

    engine = create_engine(database_url, **_engine_options(database_url))
    SessionLocal.remove()
    SessionLocal.configure(bind=engine)
    app.extensions["db_engine"] = engine

    @app.teardown_appcontext
    def cleanup_session(_exception=None) -> None:
        SessionLocal.remove()


def get_engine():
    return current_app.extensions["db_engine"]


@contextmanager
def session_scope():
    session = SessionLocal()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()
