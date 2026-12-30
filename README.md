# Library Management - Assignment 3

Topic 14 | Advanced Databases (NoSQL) | SE-2526

Team: Dias Sabit, Bakdaulet Begaliyev, Adilzhan Kuandykov

Repository: https://github.com/diassabit1/nosql-library-management

This repository contains the design for a small university library. MongoDB database creation, validators and data generation are planned for the Midterm.

## Assignment 3 files

- `docs/a3/ERD.png`: conceptual entity relationship diagram.
- `docs/a3/CRD.png`: collection relationship diagram.
- `docs/a3/ERD.dot` and `docs/a3/CRD.dot`: editable Graphviz diagram source files.
- `docs/a3/A3_Bakdaulet_Adilzhan_Dias_SE-2526.pdf`: report.
- `data/samples/`: one MongoDB Extended JSON example per collection.
- `queries/a3/`: three mongosh query examples matching the report.

The five collections are books, copies, members, loans and reservations. Author credits are embedded in books. Loans and reservations are separate to keep histories from growing inside documents.

## Recreate diagrams (optional)

Install Graphviz, then run:

```sh
dot -Tpng docs/a3/ERD.dot -o docs/a3/ERD.png
dot -Tpng docs/a3/CRD.dot -o docs/a3/CRD.png
```

## Notes before the Midterm

The sample documents show the target structure; they are illustrative, not the complete dataset. The queries are design examples and have not been executed on a database. Create validators and a consistent synthetic dataset in the Midterm. Maintain availableCopies when copy availability changes, and update the copied title when the catalog title changes. Review any instructor feedback before implementing the final database.


