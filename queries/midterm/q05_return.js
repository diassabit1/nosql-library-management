// Q05 (operation 5). Can the librarian check LIB-0001 back in?
const session = db.getMongo().startSession()
const lib = session.getDatabase(db.getName())
session.withTransaction(() => {
  const copy = lib.copies.findOneAndUpdate(
    { barcode: "LIB-0001", status: "loaned" },
    { $set: { status: "available" } })
  if (!copy) throw Error("Copy is not on loan")
  const loan = lib.loans.updateOne(
    { copyId: copy._id, status: "active" },
    { $set: { status: "returned", returnedAt: ISODate("2026-12-31") } })
  if (!loan.matchedCount) throw Error("Missing loan")
  const book = lib.books.updateOne({ _id: copy.book._id },
    { $inc: { availableCopies: 1 } })
  if (!book.matchedCount) throw Error("Missing book")
})
session.endSession()
print("Returned LIB-0001, stock increased by one")
