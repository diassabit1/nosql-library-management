// Q07 (operation 7). Which open loans were overdue at the end of Dec 30?
db.loans.find({
  dueAt: { $lte: ISODate("2026-12-30T23:59:59Z") },
  status: { $ne: "returned" }, returnedAt: { $not: { $type: "date" } }
}).sort({ dueAt: 1 }).forEach(l =>
  print("Copy", l.copyId.toString(), "due", l.dueAt.toISOString().slice(0, 10)))
