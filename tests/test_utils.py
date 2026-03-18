from gst_manager.utils import get_month_range, get_quarter_range, is_valid_arn


def test_get_month_range_returns_full_span():
    assert get_month_range("January 2025", "March 2025") == [
        "January 2025",
        "February 2025",
        "March 2025",
    ]


def test_get_quarter_range_handles_jan_to_march_boundary():
    assert get_quarter_range("October to December 2025", "January to March 2026") == [
        "October to December 2025",
        "January to March 2026",
    ]


def test_is_valid_arn_accepts_exception_values_and_rejects_short_values():
    assert is_valid_arn("Filed by client") is True
    assert is_valid_arn("ABC123") is False
