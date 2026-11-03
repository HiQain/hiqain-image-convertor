import mysql from "mysql2/promise";
import { logger } from "./logger";

/**
 * MySQL connection pool for the blog.
 *
 * Defaults target a local Laragon install (MySQL on 127.0.0.1:3306, user
 * "root" with an empty password). Every value can be overridden through the
 * environment so the same code runs against a managed database in production.
 */
const DB_HOST = process.env.DB_HOST?.trim() || "127.0.0.1";
const DB_PORT = Number(process.env.DB_PORT?.trim() || "3306");
const DB_USER = process.env.DB_USER?.trim() || "root";
const DB_PASSWORD = process.env.DB_PASSWORD ?? "";
const DB_NAME = process.env.DB_NAME?.trim() || "image_converter_blog";

let poolPromise: Promise<mysql.Pool> | null = null;

/**
 * Ensure the target database exists, then return a pool bound to it.
 *
 * The first call connects without selecting a database so it can run
 * `CREATE DATABASE IF NOT EXISTS`; later calls reuse the cached pool.
 */
export async function getPool(): Promise<mysql.Pool> {
  if (poolPromise) return poolPromise;

  poolPromise = (async () => {
    // Try to create the database if it doesn't exist. On local setups (Laragon)
    // the root user can do this; on managed/shared hosts (e.g. Hostinger) the
    // database is pre-created in the control panel and the user lacks the
    // CREATE DATABASE privilege — so this step is best-effort and never fatal.
    try {
      const bootstrap = await mysql.createConnection({
        host: DB_HOST,
        port: DB_PORT,
        user: DB_USER,
        password: DB_PASSWORD,
        multipleStatements: false,
      });
      try {
        await bootstrap.query(
          `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` ` +
            `CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
        );
      } finally {
        await bootstrap.end();
      }
    } catch (err) {
      logger.warn(
        { err: (err as Error)?.message, database: DB_NAME },
        "Could not auto-create database (expected on managed hosts); " +
          "assuming it already exists",
      );
    }

    const pool = mysql.createPool({
      host: DB_HOST,
      port: DB_PORT,
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      charset: "utf8mb4_unicode_ci",
      dateStrings: true,
    });

    logger.info({ host: DB_HOST, port: DB_PORT, database: DB_NAME }, "MySQL pool ready");
    return pool;
  })();

  return poolPromise;
}
