from __future__ import annotations

from datetime import datetime

from gst_manager.constants import ALL_QUARTERS, ARN_EXCEPTIONS


MONTH_NAMES = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
]


def normalize_database_url(database_url: str) -> str:
    database_url = database_url.strip()
    if not database_url:
        return ""
    if database_url.startswith("postgres://"):
        return database_url.replace("postgres://", "postgresql+psycopg://", 1)
    if database_url.startswith("postgresql://") and "+psycopg" not in database_url:
        return database_url.replace("postgresql://", "postgresql+psycopg://", 1)
    return database_url


def is_valid_arn(arn: str, exceptions: list[str] | None = None) -> bool:
    exceptions = exceptions or ARN_EXCEPTIONS
    if arn in exceptions:
        return True
    return len(arn) == 15 and arn.isalnum()


def parse_month_year(value: str) -> datetime | None:
    if not value:
        return None

    parts = value.strip().split(" ")
    if len(parts) != 2:
        return None

    month_name, year_str = parts
    try:
        parsed = datetime.strptime(f"1 {month_name} {year_str}", "%d %B %Y")
    except ValueError:
        return None
    return parsed.replace(day=1)


def get_month_range(from_month: str, to_month: str) -> list[str]:
    start = parse_month_year(from_month)
    end = parse_month_year(to_month)
    if start is None or end is None or start > end:
        return []

    months: list[str] = []
    current = start
    while current <= end:
        months.append(current.strftime("%B %Y"))
        if current.month == 12:
            current = current.replace(year=current.year + 1, month=1)
        else:
            current = current.replace(month=current.month + 1)
    return months


def parse_quarter(quarter_value: str) -> tuple[int, int, str] | None:
    if not quarter_value:
        return None

    parts = quarter_value.rsplit(" ", 1)
    if len(parts) != 2 or not parts[1].isdigit():
        return None

    name = parts[0].strip()
    if name not in ALL_QUARTERS:
        return None

    year = int(parts[1])
    if name == "January to March":
        year -= 1
    return ALL_QUARTERS.index(name), year, name


def get_quarter_range(from_quarter: str, to_quarter: str) -> list[str]:
    start = parse_quarter(from_quarter)
    end = parse_quarter(to_quarter)
    if start is None or end is None:
        return []

    start_index, start_year, _ = start
    end_index, end_year, _ = end

    quarters: list[str] = []
    current_index = start_index
    current_year = start_year

    while current_year < end_year or (current_year == end_year and current_index <= end_index):
        label_year = current_year + 1 if ALL_QUARTERS[current_index] == "January to March" else current_year
        quarters.append(f"{ALL_QUARTERS[current_index]} {label_year}")
        current_index += 1
        if current_index == len(ALL_QUARTERS):
            current_index = 0
            current_year += 1

    return quarters


def generate_months_list(start_year: int = 2020, years: int = 10) -> list[str]:
    values: list[str] = []
    for year in range(start_year, start_year + years + 1):
        for month in MONTH_NAMES:
            values.append(f"{month} {year}")
    return values


def generate_quarters_list(start_year: int = 2020, years: int = 10) -> list[str]:
    values: list[str] = []
    for year in range(start_year, start_year + years + 1):
        values.append(f"April to June {year}")
        values.append(f"July to September {year}")
        values.append(f"October to December {year}")
        values.append(f"January to March {year + 1}")
    return values
