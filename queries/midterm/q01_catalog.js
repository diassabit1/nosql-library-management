// Q01 (operation 1). Which programming or science books are available?
db.books.find({
  $and: [
    { $or: [{ category: "Programming" }, { category: "Science" }] },
    { availableCopies: { $gt: 0 } }]
}, { _id: 0, title: 1, availableCopies: 1 })
  .sort({ title: 1 }).limit(5)
  .forEach(b => print(b.title, "| available:", b.availableCopies))
