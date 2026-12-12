import pg from "pg";

// return date column as YYYY-MM-DD instead of 2023-06-20T00:00:00.000Z
pg.types.setTypeParser(1082, (value) => value);

let _pool;

async function getPool() {
  if (!_pool) {
    let connectionString = process.env.DATABASE_URL;

    try {
      const { env: cfEnv } = await import("cloudflare:workers");
      connectionString = cfEnv.HYPERDRIVE.connectionString;
    } catch (err) {
      const isNodeWithoutCloudflare =
        err?.code === "ERR_UNSUPPORTED_ESM_URL_SCHEME" ||
        err?.code === "MODULE_NOT_FOUND";

      if (!isNodeWithoutCloudflare) throw err;
      if (!connectionString) {
        throw new Error("DATABASE_URL is required outside Cloudflare Workers.");
      }
    }

    _pool = new pg.Pool({
      connectionString,
      maxUses: 1,
    });
  }
  return _pool;
}

export const pool = new Proxy(
  {},
  {
    get(_, prop) {
      return async (...args) => {
        const p = await getPool();
        const value = p[prop];

        if (typeof value !== "function") return value;
        return value.apply(p, args);
      };
    },
  },
);

export const query = async (text, params) =>
  (await getPool()).query(text, params);

export async function withTransaction(callback) {
  const client = await (await getPool()).connect();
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
