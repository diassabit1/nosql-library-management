// Change just one field on a valid book and try inserting it with a new ISBN.
const bad = db.books.findOne()
delete bad._id
bad.isbn = "9780000000002"
bad.authors = Array(6).fill({ name: "Test Author" })
try {
  db.books.insertOne(bad)
  throw Error("Unexpected acceptance")
} catch (error) {
  if (error.code !== 121) throw error
  print(error.code, error.message)
  const field = error.errInfo.details.schemaRulesNotSatisfied[0].propertiesNotSatisfied[0]
  const rule = field.details[0]
  print(field.propertyName, rule.operatorName, rule.specifiedAs.maxItems, "received", rule.numberOfItems)
}
