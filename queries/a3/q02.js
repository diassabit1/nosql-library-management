// Operation 2: Find available copies of a selected book.
db.copies.find(
  { "book._id": ObjectId("676000000000000000000001"), status: "available" },
  { _id: 0, "book.title": 1, barcode: 1, shelf: 1 }
).sort({ barcode: 1 });
