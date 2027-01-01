// Q07 (operation 7). Which loans are still open on Dec 31 and past due?
db.loans.find({
  dueAt: { $lte: ISODate("2026-12-30T23:59:59.999Z") },
  status: { $ne: "returned" }, returnedAt: { $not: { $type: "date" } }
}).sort({ dueAt: 1 }).forEach(l =>
  print("Copy", l.copyId.toString(), "due", l.dueAt.toISOString().slice(0, 10)))
