#!/usr/bin/env bash
# Run once on a freshly imported demo. Stops at the first failed query.
set -eu
: "${MONGODB_URI:?Export MONGODB_URI first}"
mongosh "$MONGODB_URI" --quiet --eval '
  if (db.getName() !== "library_midterm" || db.loans.countDocuments() !== 2000 ||
      db.members.countDocuments() !== 250 || db.copies.countDocuments() !== 1000 ||
      db.reservations.countDocuments() !== 300 || db.books.countDocuments() !== 500) {
    throw Error("Start with the initial library data from README section 3")
  }'

for file in queries/midterm/q*.js; do
  echo "$file"
  mongosh "$MONGODB_URI" --quiet "$file"
  if [[ "$file" == queries/midterm/q04_issue.js ]]; then
    if result=$(mongosh "$MONGODB_URI" --quiet "$file" 2>&1); then
      echo "The same copy was issued twice"
      exit 1
    fi
    [[ "$result" == *"Copy unavailable"* ]] || { echo "$result"; exit 1; }
    echo "Second checkout rejected as expected"
  fi
done

python app/main.py
mongosh "$MONGODB_URI" --quiet data/check.js
mongosh "$MONGODB_URI" --quiet tests/check_demo.js
