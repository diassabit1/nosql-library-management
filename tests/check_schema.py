"""Exercise schema and index rules without committing any changes."""
import os
from datetime import datetime

from pymongo import MongoClient
from pymongo.errors import WriteError


def expect_rejection(collection, changes, code=121, where=None):
    original = collection.find_one(where or {})
    assert original, collection.name
    with collection.database.client.start_session() as session:
        session.start_transaction()
        try:
            collection.update_one({"_id": original["_id"]}, changes, session=session)
        except WriteError as error:
            assert error.code == code, error
            print(collection.name, "rejected with", error.code)
        else:
            raise AssertionError(f"{collection.name} accepted {changes}")
        finally:
            session.abort_transaction()


with MongoClient(os.environ["MONGODB_URI"]) as client:
    db = client.get_default_database()
    if db.name != "library_midterm":
        raise SystemExit("Select library_midterm")

    expect_rejection(db.books, {"$set": {"authors": []}})
    expect_rejection(db.books, {"$set": {"availableCopies": -1}})
    expect_rejection(db.copies, {"$set": {"book._id": "wrong type"}})
    expect_rejection(db.members, {"$unset": {"joinedAt": ""}})
    expect_rejection(db.loans, {"$set": {"dueAt": datetime(2000, 1, 1)}})
    expect_rejection(db.loans, {"$set": {"status": "returned", "returnedAt": None}})
    expect_rejection(db.reservations, {"$set": {"expiresAt": datetime(2000, 1, 1)}})

    expect_rejection(db.members, {"$set": {"email": "reader2@example.org"}},
                     11000, {"email": "reader1@example.org"})
    first, second = db.loans.find({"status": "active"}).limit(2)
    expect_rejection(db.loans, {"$set": {"copyId": first["copyId"]}},
                     11000, {"_id": second["_id"]})
    hold, other = db.reservations.find({"status": "pending"}).limit(2)
    pair = {"bookId": hold["bookId"], "memberId": hold["memberId"]}
    expect_rejection(db.reservations, {"$set": pair}, 11000, {"_id": other["_id"]})
