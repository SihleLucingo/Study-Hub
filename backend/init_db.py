#!/usr/bin/env python3
"""
Database initialization script
Run this to create the database and tables
"""

import database as db

if __name__ == '__main__':
    print("🔄 Initializing Study Hub database...")
    db.init_db()
    print("✅ Database setup complete!")
    print(f"📁 Database file: {db.DATABASE_PATH}")
