// Q09 (operation 9). How do we shelve two new copies of one title?
const session = db.getMongo().startSession()
const lib = session.getDatabase(db.getName())
session.withTransaction(() => {
  const book = lib.books.findOne({ isbn: "9786010000018" }, { title: 1 })
  if (!book) throw Error("Missing book")
  lib.copies.insertMany([
    { book, barcode: "LIB-1001", shelf: "A-01", status: "available" },
    { book, barcode: "LIB-1002", shelf: "A-01", status: "available" }
  ])
  lib.books.updateOne({ _id: book._id }, { $inc: { availableCopies: 2 } })
})
session.endSession()
print("Added LIB-1001 and LIB-1002 to shelf A-01")
