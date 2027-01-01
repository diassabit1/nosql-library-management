// Read-only checks after Q01–Q11 and the Python driver.
const totals = { books: 500, copies: 1002, members: 252, loans: 2001, reservations: 276 }
for (const [name, count] of Object.entries(totals)) {
  assert.equal(db[name].countDocuments(), count, name)
}

const book = db.books.findOne({ isbn: "9786010000018" })
assert.equal(book.title, "Practical Python Foundations")
assert.equal(book.availableCopies, 4)
assert.equal(db.copies.countDocuments({ "book._id": book._id, "book.title": book.title }), 4)

const copy = db.copies.findOne({ barcode: "LIB-0001" })
const reader = db.members.findOne({ email: "reader1@example.org" })
assert.equal(copy.status, "available")
assert.equal(db.loans.countDocuments({
  copyId: copy._id, memberId: reader._id, status: "returned",
  borrowedAt: ISODate("2026-12-31"), returnedAt: ISODate("2026-12-31")
}), 1)

const member = db.members.findOne({ email: "reader2@example.org" })
assert.equal(db.reservations.countDocuments({
  memberId: member._id, bookId: book._id, status: "pending"
}), 1)
assert.equal(db.reservations.countDocuments({
  status: "expired", expiresAt: { $lt: ISODate("2025-12-31") }
}), 0)
assert.equal(db.members.countDocuments({
  email: { $in: ["dana@example.org", "sam@example.org"] }
}), 2)
print("Checkout, return, reservations, new readers and catalog updates verified")
