// Q04 (operation 4). Can reader 1 borrow LIB-0001 for 14 days?
const session = db.getMongo().startSession()
const lib = session.getDatabase(db.getName())
session.withTransaction(() => {
  const member = lib.members.findOne({
    email: "reader1@example.org", status: "active"
  })
  if (!member) throw Error("Member unavailable")
  const copy = lib.copies.findOneAndUpdate(
    { barcode: "LIB-0001", status: "available" },
    { $set: { status: "loaned" } })
  if (!copy) throw Error("Copy unavailable")
  lib.loans.insertOne({
    copyId: copy._id, memberId: member._id, status: "active",
    borrowedAt: ISODate("2026-12-31"), dueAt: ISODate("2027-01-14"),
    returnedAt: null
  })
  const result = lib.books.updateOne(
    { _id: copy.book._id, availableCopies: { $gt: 0 } },
    { $inc: { availableCopies: -1 } })
  if (!result.matchedCount) throw Error("Check stock")
})
session.endSession()
print("Issued LIB-0001 to reader 1, due 2027-01-14")
