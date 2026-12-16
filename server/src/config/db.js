import pg from "pg";
import dotenv from "dotenv";

const nodeEnv = process.env.NODE_ENV || "development";

// quiet: true removes the "injected env" lines from the logs and the test output
dotenv.config({ path: `.env.${nodeEnv}`, quiet: true });
dotenv.config({ path: ".env", quiet: true });

// return date column as YYYY-MM-DD instead of 2023-06-20T00:00:00.000Z
pg.types.setTypeParser(1082, (value) => value);

let _poolPromise;

async function createPool() {
  let connectionString = process.env.DATABASE_URL;
  let onCloudflare = false;

  try {
    const { env: cfEnv } = await import("cloudflare:workers");
    connectionString = cfEnv.HYPERDRIVE.connectionString;
    onCloudflare = true;
  } catch (err) {
    const isNodeWithoutCloudflare = [
      "ERR_UNSUPPORTED_ESM_URL_SCHEME",
      "ERR_MODULE_NOT_FOUND",
      "MODULE_NOT_FOUND",
    ].includes(err?.code);

    if (!isNodeWithoutCloudflare) throw err;
    if (!connectionString) {
      throw new Error("DATABASE_URL is required outside Cloudflare Workers.");
    }
  }

  const pool = new pg.Pool(
    onCloudflare
      ? { connectionString, maxUses: 1 } // Workers: one use per connection (Hyperdrive pools for you)
      : {
         connectionString,
          max: 10,
          idleTimeoutMillis: 30_000,
          connectionTimeoutMillis: 10_000, // Neon can need a few seconds to wake up
          statement_timeout: 15_000 // Neon can need a few seconds to wake up
        }
  );

  // Neon closes idle connections; without this handler the process would crash
  pool.on("error", (err) => console.error("[db] idle client error:", err.message));

  return pool;
}

// one shared promise, so two simultaneous first requests never create two pools
function getPool() {
  if (!_poolPromise) {
    _poolPromise = createPool().catch((err) => {
      _poolPromise = undefined; // allow a retry after a failure
      throw err;
    });
  }
  return _poolPromise;
}

export const pool = new Proxy(
  {},
  {
    get(_, prop) {
      // without this, `await pool` would treat the proxy as a promise and hang
      if (prop === "then" || typeof prop === "symbol") return undefined;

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