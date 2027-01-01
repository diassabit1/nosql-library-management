// Q06 (operation 6). Can reader 2 reserve the first title for a week?
const member = db.members.findOne({
  email: "reader2@example.org", status: "active"
})
const book = db.books.findOne({ isbn: "9786010000018" })
if (!member || !book) throw Error("Check member and book")
const pair = { memberId: member._id, bookId: book._id, status: "pending" }
if (db.reservations.findOne(pair)) throw Error("Already reserved")
db.reservations.insertOne({
  ...pair, reservedAt: ISODate("2026-12-31"), expiresAt: ISODate("2027-01-07")
})
print(member.name, "reserved", book.title, "until 2027-01-07")
