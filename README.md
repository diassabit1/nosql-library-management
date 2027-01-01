# Library Management · Midterm

Topic 14 | Advanced Databases (NoSQL) | SE-2526

Dias Sabit, Bakdaulet Begaliyev, Adilzhan Kuandykov

This university library tracks titles, individual copies, readers, loans and reservations.
The demo clock is **31 December 2026 UTC** so overdue loans and retention results stay reproducible.

[Assignment 3](docs/a3/) · [PDF report](docs/midterm/Midterm_Sabit_Begaliyev_Kuandykov_SE-2526.pdf) · [Word report](docs/midterm/Midterm_Sabit_Begaliyev_Kuandykov_SE-2526.docx) · [Slides](docs/midterm/Library.pptx) · [Results](docs/midterm/results/)

## 1. Prepare the environment

Tested in Bash on Ubuntu with MongoDB Community Server 8.0.40 (mongod),
mongosh 2.14.4, MongoDB Database Tools 100.20.1 (mongoimport), Python 3.14.4
with venv and pip, Faker 40.83.0 and PyMongo 4.20.3.
Run from the repository root. Keep the same terminal for all steps.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp -n .env.example .env
export MONGODB_URI="$(cut -d= -f2- .env)"
```

The example uses a local connection without credentials. Keep real connection details in the ignored .env only.

## 2. Start a separate local server

Use one replica set member so issue, return, intake and title changes can use transactions.
Port 27140 is separate from the usual standalone server on 27017.
Skip the start command if this project server is already running.

```bash
mkdir -p .local/db
mongod --dbpath "$PWD/.local/db" --logpath "$PWD/.local/server.log" --port 27140 --bind_ip 127.0.0.1 --replSet libraryRS --fork
```

Initialize only once per new data directory.

```bash
mongosh --port 27140 --quiet --eval 'rs.initiate({_id:"libraryRS",members:[{_id:0,host:"localhost:27140"}]})'
```

Wait for the primary. Compass can use the same URI as the shell.

```bash
mongosh "$MONGODB_URI" --quiet --eval 'print(db.hello().isWritablePrimary)'
```

## 3. Build an empty library

Run once on an empty library_midterm database. The generator writes all five Extended JSON
files to data/. The seed is 14. The original Assignment 3 samples are separate examples.

```bash
mongosh "$MONGODB_URI" --quiet schema/create_collections.js
python data/generate.py
mongoimport --uri "$MONGODB_URI" --collection books --file data/books.json --jsonArray --stopOnError
mongosh "$MONGODB_URI" --quiet data/load.js
mongosh "$MONGODB_URI" --quiet data/check.js
mongosh "$MONGODB_URI" --quiet schema/reject.js
```

load.js decodes the other four files with EJSON.parse and uses insertMany.
Expect 500 books, 1,000 copies, 250 members, 2,000 loans and 300 reservations.
All five reference checks should return zero missing documents. Check that no loan periods overlap for the same copy. Error 121 in reject.js
is intentional. The sixth author breaks the five-author limit.

## 4. Run the workload once in order

```bash
for file in queries/midterm/q*.js; do
  echo "$file"
  mongosh "$MONGODB_URI" --quiet "$file" || break
done
python app/main.py
mongosh "$MONGODB_URI" --quiet data/check.js
```

Q04 issues LIB-0001 and Q05 returns it. Q09 adds two copies, Q10 removes 32 old
expired reservations and Q11 updates the title on four copies. The driver repeats
Q01 and Q08 with a different email. Final counts are 500 books, 1,002 copies,
252 members, 2,001 loans and 269 reservations. The write scripts use fixed examples.
Rebuild for another full run. For a repeatable read-only demo use these two commands.

```bash
mongosh "$MONGODB_URI" --quiet queries/midterm/q01_catalog.js
mongosh "$MONGODB_URI" --quiet queries/midterm/q03_history.js
```

## 5. Rebuild for the defense

**Destructive.** Only use this on the disposable project database. This deletes all
library_midterm data. Check the local port and database before continuing.

```bash
mongosh --port 27140 library_midterm --quiet --eval 'if (db.getName() === "library_midterm" && db.hello().setName === "libraryRS") printjson(db.dropDatabase())'
```

Repeat steps 3 and 4. To stop only the project server after the demo, run
`mongod --dbpath "$PWD/.local/db" --shutdown`. Restart with step 2, skipping rs.initiate.

## Design files

The [final CRD](docs/midterm/CRD.png) retains the Assignment 3 relationships.
The [use cases](docs/midterm/use_case.png) cover all 11 operations.
The [sequence](docs/midterm/sequence.png) follows Q04.
Editable Graphviz and PlantUML sources are alongside the images.
