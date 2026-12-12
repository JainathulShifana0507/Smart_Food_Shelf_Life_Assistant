
import sqlite3
import os

# Get the backend folder location
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Create the database inside backend/instance
INSTANCE_DIR = os.path.join(BASE_DIR, "instance")
os.makedirs(INSTANCE_DIR, exist_ok=True)

DATABASE_PATH = os.path.join(INSTANCE_DIR, "freshwise.db")


def get_db_connection():
    """Connect to the FreshWise SQLite database."""
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    """Create the foods table if it does not already exist."""
    connection = get_db_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS foods (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            food_name TEXT NOT NULL,
            category TEXT NOT NULL,
            purchase_date TEXT NOT NULL,
            expiry_date TEXT NOT NULL,
            storage_type TEXT NOT NULL,
            temperature REAL,
            humidity REAL,
            packaging TEXT,
            remaining_days INTEGER,
            freshness_status TEXT,
            recommendation TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    connection.close()

    print("FreshWise database initialized successfully!")
