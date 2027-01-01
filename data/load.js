// Books are loaded separately with mongoimport.
for (const name of ["copies", "members", "loans", "reservations"]) {
  const rows = EJSON.parse(fs.readFileSync("data/" + name + ".json", "utf8"))
  db[name].insertMany(rows)
  print(name, rows.length)
}
