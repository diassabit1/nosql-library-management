"""Q01 and Q08, using the Python driver."""
import os
from datetime import datetime

from pymongo import MongoClient
from pymongo.errors import DuplicateKeyError


def show_catalog(db):
    filters = {"category": {"$in": ["Programming", "Science"]},
               "availableCopies": {"$gt": 0}}
    fields = {"_id": 0, "title": 1, "availableCopies": 1}
    for book in db.books.find(filters, fields).sort("title", 1).limit(5):
        print(book["title"], "| available:", book["availableCopies"])


def register_member(db):
    try:
        db.members.insert_one({
            "name": "Sam Lake", "email": "sam@example.org",
            "joinedAt": datetime(2026, 12, 31), "status": "active"
        })
        print("Registered sam@example.org")
    except DuplicateKeyError:
        print("This reader is already registered")


if __name__ == "__main__":
    with MongoClient(os.environ["MONGODB_URI"]) as client:
        library = client.get_default_database()
        if library.name != "library_midterm":
            raise ValueError("Select library_midterm")
        show_catalog(library)
        register_member(library)
