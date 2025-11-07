import { buildApp } from "./app.js";
import { env } from "./config/env.js";

async function start() {
  try {
    const app = await buildApp();

    await app.listen({
      port: env.PORT,
      host: "0.0.0.0",
    });

    console.log(`🚀 Auth service running on http://localhost:${env.PORT}`);
    console.log(`📝 Environment: ${env.NODE_ENV}`);
  } catch (err) {
    console.error("Error starting server:", err);
    process.exit(1);
  }
}

start();

