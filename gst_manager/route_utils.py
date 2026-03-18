from __future__ import annotations

from flask import current_app, session


def merged_form(defaults: dict, source: dict | None = None) -> dict:
    values = defaults.copy()
    source = source or {}
    for key in defaults:
        if key in source:
            values[key] = source.get(key, "")
    return values


def clear_pending(session_key: str) -> None:
    session.pop(session_key, None)


def pending_form(session_key: str, defaults: dict) -> dict:
    return merged_form(defaults, session.get(session_key))


def admin_password_matches(password: str) -> bool:
    return password == current_app.config["ADMIN_PASSWORD"]
