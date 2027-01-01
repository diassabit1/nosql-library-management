"""Build a repeatable library snapshot for 31 December 2026."""
import random
from datetime import datetime, timedelta
from pathlib import Path

from bson import ObjectId, json_util
from faker import Faker

random.seed(14)
fake = Faker("en_US")
fake.seed_instance(14)
today = datetime(2026, 12, 31)
day = timedelta(days=1)


def oid(group, number):
    return ObjectId(f"{group:02d}{number:022d}")


def save(name, rows):
    path = Path(__file__).with_name(name + ".json")
    path.write_text(json_util.dumps(rows, indent=2), encoding="utf-8")
    print(name, len(rows))


def isbn(number):
    digits = f"978601{number:06d}"
    total = sum(int(d) * (1 if i % 2 == 0 else 3) for i, d in enumerate(digits))
    return digits + str(-total % 10)


topics = {
    "Programming": "Python|Java|SQL|MongoDB|Web Design|Algorithms|Data Structures|Linux|Robotics|Cloud Computing",
    "Science": "Chemistry|Physics|Astronomy|Ecology|Genetics|Geology|Optics|Biology|Botany|Mechanics",
    "Fiction": "the River|the Forest|the Lake|the City|the Sea|the Valley|the Steppe|the Island|the Castle|the Moon",
    "History": "Central Asia|Europe|Ancient Rome|Egypt|China|Japan|Kazakhstan|Greece|India|the Silk Road",
    "Other": "Music|Art|Design|Economics|Finance|Law|Education|Philosophy|Architecture|Photography"
}
prefixes = ["Practical", "Modern", "A Guide to", "Understanding", "Exploring",
            "Introduction to", "Studies in", "Foundations of", "Essays on", "Discovering"]
fiction = ["Beyond", "Letters from", "Shadows over", "Winter by", "Return to",
           "Tales of", "Echoes of", "Across", "Secrets of", "The Road to"]

authors = [{"name": fake.name()} for _ in range(320)]
books = []
for category, subjects in topics.items():
    # Use recent editions for programming topics such as MongoDB and cloud computing.
    first_year = 2012 if category == "Programming" else 1980
    for prefix in fiction if category == "Fiction" else prefixes:
        for subject in subjects.split("|"):
            n = len(books) + 1
            count = random.choices([1, 2, 3], [75, 20, 5])[0]
            books.append({
                "_id": oid(1, n), "isbn": isbn(n), "title": prefix + " " + subject,
                "authors": random.sample(authors, count), "category": category,
                "publishedYear": random.randint(first_year, 2024), "availableCopies": 0
            })

members = []
for n in range(1, 251):
    members.append({
        "_id": oid(3, n), "name": fake.name(), "email": f"reader{n}@example.org",
        "joinedAt": datetime(2023, 1, 1) + day * random.randrange(600),
        "status": "suspended" if n % 20 == 0 else "active"
    })

copies = []
for index, book in enumerate(books):
    for _ in range([2, 1, 3, 2][index % 4]):
        n = len(copies) + 1
        copies.append({
            "_id": oid(2, n), "book": {"_id": book["_id"], "title": book["title"]},
            "barcode": f"LIB-{n:04d}", "shelf": f"A-{index // 10 + 1:02d}",
            "status": "maintenance" if n % 41 == 0 else "available"
        })

# One loan per copy per 30-day period. Returns take at most 20 days.
readers = [m["_id"] for m in members if m["status"] == "active"]
pool = [c for c in copies[1:] if c["status"] == "available"]
popular = random.sample(pool, 55)
loans = []
for month in range(20):
    selected = random.sample(popular, 30)
    selected += random.sample([c for c in pool if c not in popular], 70)
    for copy in selected:
        start = today - day * (random.randint(1, 28) if month == 0 else 30 * month + random.randint(21, 30))
        end = start + day * random.randint(4, 20)
        if end > today:
            copy["status"] = "loaned"
            end = None
        loans.append({
            "_id": oid(4, len(loans) + 1), "copyId": copy["_id"],
            "memberId": random.choice(readers), "borrowedAt": start,
            "dueAt": start + 14 * day, "returnedAt": end,
            "status": "returned" if end else "active"
        })

for book in books:
    book["availableCopies"] = sum(c["book"]["_id"] == book["_id"]
                                  and c["status"] == "available" for c in copies)

# A fulfilled reservation must lead to a loan for the same reader and title.
book_for_copy = {copy["_id"]: copy["book"]["_id"] for copy in copies}
pickups = random.sample(loans, 150)
reservations = []
for n in range(1, 301):
    if pickups:
        loan = pickups.pop()
        member_id = loan["memberId"]
        book_id = book_for_copy[loan["copyId"]]
        start = loan["borrowedAt"] - random.randint(1, 6) * day
        status = "fulfilled"
    else:
        member_id = random.choice(readers)
        book_id = random.choice(books[1:])["_id"]
        start = today - random.randint(8, 600) * day
        status = random.choice(["expired", "cancelled"])
        if n > 297:
            start = today - (300 - n) * day
            status = "pending"
    reservations.append({
        "_id": oid(5, n), "bookId": book_id, "memberId": member_id,
        "reservedAt": start, "expiresAt": start + 7 * day, "status": status
    })

save("books", books)
save("copies", copies)
save("members", members)
save("loans", loans)
save("reservations", reservations)
