import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

type Schema = typeof schema;

// Cache the pool and drizzle instance on globalThis so serverless cold-starts
// don't churn through database connections across warm invocations.
const globalForDb = globalThis as unknown as {
  __pool?: pg.Pool;
  __db?: NodePgDatabase<Schema>;
};

export const pool: pg.Pool =
  globalForDb.__pool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 10_000,
  });

export const db: NodePgDatabase<Schema> =
  globalForDb.__db ?? drizzle(pool, { schema });

if (!globalForDb.__pool) globalForDb.__pool = pool;
if (!globalForDb.__db) globalForDb.__db = db;

export * from "./schema";
