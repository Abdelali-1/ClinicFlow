import pg from "pg";
import dotenv from "dotenv";

const nodeEnv = process.env.NODE_ENV || "development";

dotenv.config({ path: `.env.${nodeEnv}`, quiet: true });
dotenv.config({ path: ".env", quiet: true });

pg.types.setTypeParser(1082, (value) => value);

// --------------------------------------------------
// Runtime detection
// --------------------------------------------------

let cloudflareRuntime = false;

async function getRuntimeConfig() {
  try {
    const { env: cfEnv } = await import("cloudflare:workers");

    if (!cfEnv?.HYPERDRIVE?.connectionString) {
      throw new Error("Cloudflare HYPERDRIVE binding is missing.");
    }

    cloudflareRuntime = true;

    return {
      isCloudflare: true,
      connectionString: cfEnv.HYPERDRIVE.connectionString,
    };
  } catch (error) {
    if (error.message === "Cloudflare HYPERDRIVE binding is missing.") {
      throw error;
    }

    const unsupported =
      error?.code === "ERR_UNSUPPORTED_ESM_URL_SCHEME" ||
      error?.code === "ERR_MODULE_NOT_FOUND" ||
      error?.code === "MODULE_NOT_FOUND";

    if (!unsupported) throw error;

    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
      throw new Error("DATABASE_URL is required outside Cloudflare.");
    }

    cloudflareRuntime = false;

    return {
      isCloudflare: false,
      connectionString,
    };
  }
}

// --------------------------------------------------
// Local development Pool only
// --------------------------------------------------

let localPoolPromise;

async function getLocalPool() {
  if (cloudflareRuntime) {
    throw new Error("pg.Pool must not be used in Cloudflare Workers.");
  }

  if (!localPoolPromise) {
    localPoolPromise = (async () => {
      const config = await getRuntimeConfig();

      const pool = new pg.Pool({
        connectionString: config.connectionString,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 10000,
        statement_timeout: 15000,
      });

      pool.on("error", (error) => {
        console.error("[db] Local idle client error:", error.message);
      });

      return pool;
    })().catch((error) => {
      localPoolPromise = undefined;
      throw error;
    });
  }

  return localPoolPromise;
}

// --------------------------------------------------
// Cloudflare Client
// --------------------------------------------------

async function createCloudflareClient() {
  const config = await getRuntimeConfig();

  if (!config.isCloudflare) {
    throw new Error("Cloudflare runtime is not available.");
  }

  const client = new pg.Client({
    connectionString: config.connectionString,
  });

  await client.connect();

  return client;
}

// --------------------------------------------------
// Query
// --------------------------------------------------

export async function query(text, params = []) {
  if (cloudflareRuntime) {
    const client = await createCloudflareClient();

    // Do not call client.end() in Cloudflare Workers.
    // Hyperdrive manages the underlying connection pool.
    return client.query(text, params);
  }

  const pool = await getLocalPool();
  return pool.query(text, params);
}

// --------------------------------------------------
// Transactions
// --------------------------------------------------

export async function withTransaction(callback) {
  if (cloudflareRuntime) {
    const client = await createCloudflareClient();

    try {
      await client.query("BEGIN");

      const result = await callback(client);

      await client.query("COMMIT");

      return result;
    } catch (error) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("[db] Rollback failed:", rollbackError.message);
      }

      throw error;
    }

    // No client.end() in Cloudflare.
  }

  const pool = await getLocalPool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await callback(client);

    await client.query("COMMIT");

    return result;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      console.error("[db] Rollback failed:", rollbackError.message);
    }

    throw error;
  } finally {
    client.release();
  }
}

// --------------------------------------------------
// Backward-compatible pool facade
// --------------------------------------------------

export const pool = {
  query,

  async connect() {
    if (cloudflareRuntime) {
      const client = await createCloudflareClient();

      // Compatibility for old code calling client.release().
      client.release = () => {};

      return client;
    }

    const localPool = await getLocalPool();
    return localPool.connect();
  },

  async end() {
    if (cloudflareRuntime) return;

    if (localPoolPromise) {
      const localPool = await localPoolPromise;
      await localPool.end();
      localPoolPromise = undefined;
    }
  },
};
