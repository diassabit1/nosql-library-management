// Q08 (operation 8). How can staff register a new reader?
const result = db.members.insertOne({
  name: "Dana Aral", email: "dana@example.org",
  status: "active", joinedAt: ISODate("2026-12-31")
})
print("Registered dana@example.org:", result.acknowledged)
