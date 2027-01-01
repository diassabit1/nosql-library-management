// Run once on the empty demo database.
if (db.getName() !== "library_midterm" || db.getCollectionNames().length) {
  throw Error("Select an empty library_midterm database")
}

const id = { bsonType: "objectId" }
const date = { bsonType: "date" }
const title = { bsonType: "string", minLength: 1, maxLength: 200 }
const nameField = { bsonType: "string", minLength: 1, maxLength: 120 }

function object(fields) {
  return { bsonType: "object", required: Object.keys(fields),
    additionalProperties: false, properties: fields }
}

function create(name, fields, rule) {
  const validator = { $jsonSchema: object({ _id: id, ...fields }) }
  if (rule) validator.$expr = rule
  db.createCollection(name, {
    validator, validationLevel: "strict", validationAction: "error"
  })
}

create("books", {
  isbn: { bsonType: "string", pattern: "^[0-9]{13}$" },
  title,
  authors: { bsonType: "array", minItems: 1, maxItems: 5,
    items: object({ name: nameField }) },
  category: { enum: ["Programming", "Science", "Fiction", "History", "Other"] },
  publishedYear: { bsonType: "number", multipleOf: 1, minimum: 1450, maximum: 2026 },
  availableCopies: { bsonType: "number", multipleOf: 1, minimum: 0 }
})

create("copies", {
  book: object({ _id: id, title }),
  barcode: { bsonType: "string", pattern: "^LIB-[0-9]{4,}$" },
  shelf: { bsonType: "string", minLength: 1, maxLength: 30 },
  status: { enum: ["available", "loaned", "maintenance"] }
})

create("members", {
  name: nameField,
  email: { bsonType: "string", pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$" },
  joinedAt: date,
  status: { enum: ["active", "suspended"] }
})

create("loans", {
  copyId: id, memberId: id, borrowedAt: date, dueAt: date,
  returnedAt: { bsonType: ["date", "null"] },
  status: { enum: ["active", "returned"] }
}, { $and: [
  { $gte: ["$dueAt", "$borrowedAt"] },
  { $cond: [
    { $eq: ["$status", "active"] },
    { $eq: ["$returnedAt", null] },
    { $gte: ["$returnedAt", "$borrowedAt"] }
  ] }
] })

create("reservations", {
  bookId: id, memberId: id, reservedAt: date, expiresAt: date,
  status: { enum: ["pending", "fulfilled", "cancelled", "expired"] }
}, { $gte: ["$expiresAt", "$reservedAt"] })

db.books.createIndex({ isbn: 1 }, { unique: true })
db.books.createIndex({ category: 1, title: 1 })
db.copies.createIndex({ barcode: 1 }, { unique: true })
db.copies.createIndex({ "book._id": 1, status: 1 })
db.members.createIndex({ email: 1 }, { unique: true })
db.loans.createIndex({ memberId: 1, borrowedAt: -1 })
db.loans.createIndex({ status: 1, dueAt: 1 })
db.loans.createIndex({ copyId: 1 }, {
  unique: true, partialFilterExpression: { status: "active" }
})
db.reservations.createIndex({ bookId: 1, status: 1, reservedAt: 1 })
db.reservations.createIndex({ memberId: 1, status: 1 })
db.reservations.createIndex({ memberId: 1, bookId: 1 }, {
  unique: true, partialFilterExpression: { status: "pending" }
})
db.reservations.createIndex({ status: 1, expiresAt: 1 })
print("Created five collections and their indexes")
