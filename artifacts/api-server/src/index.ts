import app from "./app";
import { logger } from "./lib/logger";
import { initDb } from "./lib/blog-store";

// Default to 8080 (the port the artifact config expects) so `pnpm dev` works
// locally without having to set PORT by hand.
const rawPort = process.env["PORT"] ?? "8080";

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

async function main(): Promise<void> {
  // Create the database/table and seed the starter posts. Logged but not fatal:
  // the server still comes up so health checks pass even if the DB is briefly
  // unavailable (individual blog requests will surface the error instead).
  try {
    await initDb();
  } catch (err) {
    logger.error({ err }, "Blog database initialization failed");
  }

  app.listen(port, (err) => {
    if (err) {
      logger.error({ err }, "Error listening on port");
      process.exit(1);
    }
    logger.info({ port }, "Server listening");
  });
}

void main();
