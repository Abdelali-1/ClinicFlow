import "dotenv/config";
import pg from "pg";

const p = new pg.Pool({ connectionString: process.env.DATABASE_URL });
console.log(
  "applied:",
  (await p.query("select name from schema_migrations order by name")).rows.map(
    (r) => r.name,
  ),
);
console.log(
  "tables:",
  (
    await p.query(
      "select tablename from pg_tables where schemaname='public' order by 1",
    )
  ).rows.map((r) => r.tablename),
);
await p.end();
