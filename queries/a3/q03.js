// Operation 3: Show the most recent loans for a member.
db.loans.find(
  { memberId: ObjectId("676000000000000000000003") },
  { _id: 0, copyId: 1, borrowedAt: 1, dueAt: 1, status: 1 }
).sort({ borrowedAt: -1 }).limit(10);
