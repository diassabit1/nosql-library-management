"""Check the generated files before importing them. Run from the repo root."""
from collections import Counter
from pathlib import Path

from bson import json_util


def read(name, expected):
    path = Path("data") / (name + ".json")
    rows = json_util.loads(path.read_text(encoding="utf-8"))
    assert len(rows) == expected, name
    assert len({row["_id"] for row in rows}) == expected, name
    return rows


books = read("books", 500)
read("copies", 1000)
read("members", 250)
loans = read("loans", 2000)
holds = read("reservations", 300)

for book in books:
    if book["category"] == "Programming":
        assert 2012 <= book["publishedYear"] <= 2024, book["title"]

months = {loan["borrowedAt"].strftime("%Y-%m") for loan in loans}
counts = Counter(loan["copyId"] for loan in loans)
assert len(months) >= 12
assert max(counts.values()) >= 10 and 1 in counts.values()
assert sum(h["status"] == "fulfilled" for h in holds) == 150
print("Seed OK: 4,050 records,", len(months), "months, busiest copy:",
      max(counts.values()), "loans")
