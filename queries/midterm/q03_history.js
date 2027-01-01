// Q03 (operation 3). Which three books did reader 1 borrow most recently?
db.loans.aggregate([
  { $match: { memberId: ObjectId("030000000000000000000001"),
    status: { $in: ["active", "returned"] } } },
  { $sort: { borrowedAt: -1, _id: -1 } }, { $limit: 3 },
  { $lookup: { from: "copies", localField: "copyId",
    foreignField: "_id", as: "copy" } },
  { $unwind: "$copy" }
]).forEach(l => print(l.borrowedAt.toISOString().slice(0, 10),
  l.copy.book.title, l.status))
