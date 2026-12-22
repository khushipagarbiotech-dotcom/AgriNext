import sqlite3
from contextlib import contextmanager
from pathlib import Path

from .config import DATABASE_URL

# SQLite by default. For PostgreSQL, swap this module for SQLAlchemy/psycopg using DATABASE_URL.
_path = DATABASE_URL.replace("sqlite:///", "", 1)


@contextmanager
def conn():
    Path(_path).parent.mkdir(parents=True, exist_ok=True)
    c = sqlite3.connect(_path)
    c.row_factory = sqlite3.Row
    try:
        yield c
        c.commit()
    finally:
        c.close()


def init_db():
    with conn() as c:
        c.execute("""CREATE TABLE IF NOT EXISTS contact_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL, email TEXT NOT NULL, subject TEXT NOT NULL, message TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP)""")
