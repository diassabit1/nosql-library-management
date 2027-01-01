// Q02 (operation 2). Where can a reader find Practical Python?
db.copies.find({
  "book._id": ObjectId("010000000000000000000001"),
  $nor: [{ status: "loaned" }, { status: "maintenance" }]
}, { _id: 0, barcode: 1, shelf: 1, "book.title": 1 })
  .sort({ barcode: 1 })
  .forEach(c => print(c.book.title, c.barcode, c.shelf))
