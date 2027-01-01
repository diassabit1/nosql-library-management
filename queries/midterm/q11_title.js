// Q11 (operation 11). How do we fix the catalog title and all its copies?
const session = db.getMongo().startSession()
const lib = session.getDatabase(db.getName())
const title = "Practical Python Foundations"
let changed
session.withTransaction(() => {
  const book = lib.books.findOneAndUpdate(
    { isbn: "9786010000018" }, { $set: { title } })
  if (!book) throw Error("Missing book")
  changed = lib.copies.updateMany({ "book._id": book._id },
    { $set: { "book.title": title } }).modifiedCount
})
session.endSession()
print(title, "| copies updated:", changed)
