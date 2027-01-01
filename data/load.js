// Books are loaded separately with mongoimport.
const targets = ["copies", "members", "loans", "reservations"]
if (db.getName() !== "library_midterm" || !db.books.findOne()) {
  throw Error("Select library_midterm and import books first")
}

const collections = db.getCollectionNames()
for (const name of targets) {
  if (!collections.includes(name) || db[name].findOne()) {
    throw Error("Expected an empty collection: " + name)
  }
}

for (const name of targets) {
  const rows = EJSON.parse(fs.readFileSync("data/" + name + ".json", "utf8"))
  db[name].insertMany(rows)
  print(name, rows.length)
}
