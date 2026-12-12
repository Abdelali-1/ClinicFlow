import pg from "pg";
import { env as cfEnv } from "cloudflare:workers";

// return date column as YYYY-MM-DD instead of 2023-06-20T00:00:00.000Z
pg.types.setTypeParser(1082, (value) => value);

let _pool;

// the pool is created on the first request, not when the file loads
function getPool() {
  if (!_pool) {
    _pool = new pg.Pool({
      connectionString: cfEnv.HYPERDRIVE.connectionString,
      maxUses: 1,
    });
  }
  return _pool;
}

// keeps `import { pool }` working in your other files
export const pool = new Proxy(
  {},
  {
    get(_, prop) {
      const p = getPool();
      const value = p[prop];
      return typeof value === "function" ? value.bind(p) : value;
    },
  },
);

export const query = (text, params) => getPool().query(text, params);

export async function withTransaction(callback) {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
