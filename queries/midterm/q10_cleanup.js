// Q10 (operation 10). Which expired reservations are over a year old?
const result = db.reservations.deleteMany({
  status: "expired", expiresAt: { $lt: ISODate("2025-12-31") }
})
print("Expired reservations deleted:", result.deletedCount)
