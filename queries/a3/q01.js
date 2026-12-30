// Operation 1: Browse available programming books.
db.books.find(
  { category: "Programming", availableCopies: { $gt: 0 } },
  { _id: 0, title: 1, authors: 1, availableCopies: 1 }
).sort({ title: 1 }).limit(10);
