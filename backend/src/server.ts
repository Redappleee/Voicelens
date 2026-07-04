import { app } from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";

await connectDatabase();

const server = app.listen(env.port, () => {
  console.log(`VoiceLens API listening on http://localhost:${env.port}`);
});

server.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${env.port} is already in use. Stop the running process or set PORT to another port.`);
    process.exit(1);
  }

  console.error("Server startup error:", error);
  process.exit(1);
});
