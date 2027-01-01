function check(collection, field, target) {
  const missing = db[collection].aggregate([
    { $lookup: { from: target, localField: field, foreignField: "_id", as: "parent" } },
    { $match: { parent: { $size: 0 } } },
    { $count: "missing" }
  ]).toArray()
  assert.equal(missing.length, 0, collection + "." + field)
  print(collection + "." + field, "0 missing")
}

check("copies", "book._id", "books")
check("loans", "copyId", "copies")
check("loans", "memberId", "members")
check("reservations", "bookId", "books")
check("reservations", "memberId", "members")

for (const book of db.books.find()) {
  const copies = db.copies.find({ "book._id": book._id }).toArray()
  assert.equal(book.availableCopies, copies.filter(c => c.status === "available").length)
  for (const copy of copies) {
    assert.equal(copy.book.title, book.title)
    const active = db.loans.countDocuments({ copyId: copy._id, status: "active" })
    assert.equal(active, copy.status === "loaned" ? 1 : 0, copy.barcode)
  }
}
print("Titles, availability and active loans agree")
for (const name of db.getCollectionNames().sort()) print(name, db[name].countDocuments())

// A new loan must start after the previous one has ended.
let previous = null
for (const loan of db.loans.find().sort({ copyId: 1, borrowedAt: 1 })) {
  if (previous && previous.copyId.equals(loan.copyId)) {
    if (!previous.returnedAt || previous.returnedAt > loan.borrowedAt) {
      throw Error("Overlapping loans for " + loan.copyId)
    }
  }
  previous = loan
}
print("No overlapping loan periods")

// A pickup can use any physical copy of the reserved title.
let pickups = 0
for (const hold of db.reservations.find({ status: "fulfilled" })) {
  const ids = db.copies.distinct("_id", { "book._id": hold.bookId })
  const loan = db.loans.findOne({
    memberId: hold.memberId,
    copyId: { $in: ids },
    borrowedAt: { $gte: hold.reservedAt, $lt: hold.expiresAt }
  })
  if (!loan) throw Error("Missing pickup for reservation " + hold._id)
  pickups++
}
print("Fulfilled reservations matched to loans:", pickups)

function checkMembership(collection, dateField) {
  const early = db[collection].aggregate([
    { $lookup: { from: "members", localField: "memberId", foreignField: "_id", as: "member" } },
    { $unwind: "$member" },
    { $match: { $expr: { $lt: ["$" + dateField, "$member.joinedAt"] } } },
    { $limit: 1 }
  ]).toArray()
  if (early.length) throw Error(collection + " before registration: " + early[0]._id)
}

checkMembership("loans", "borrowedAt")
checkMembership("reservations", "reservedAt")
print("All activity starts on or after registration")
