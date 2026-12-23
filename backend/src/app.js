import express from "express";
import { createServer } from "node:http";
import mongoose from "mongoose";
import cors from "cors";
import userRoutes from "./route/userRoute.js";
import { connectToSocket } from "./controller/socketManager.js";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const envFilePath = resolve(dirname(fileURLToPath(import.meta.url)), "../.env");
if (existsSync(envFilePath)) {
  process.loadEnvFile(envFilePath);
}

const app = express();
const server = createServer(app);

const port = Number(process.env.PORT ?? 8000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid TCP port between 1 and 65535.");
}

const defaultFrontendOrigins =
  process.env.NODE_ENV === "production" ? "" : "http://localhost:5173";
const frontendOrigins = (process.env.FRONTEND_ORIGINS?.trim() || defaultFrontendOrigins)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (frontendOrigins.length === 0) {
  throw new Error("FRONTEND_ORIGINS must contain at least one allowed browser origin.");
}
if (frontendOrigins.includes("*")) {
  throw new Error("FRONTEND_ORIGINS must list explicit origins; wildcard origins are not allowed.");
}

app.use(cors({ origin: frontendOrigins, credentials: true }));
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ limit: "40kb", extended: true }));
app.get("/", (_req, res) => {
  res.json({
    service: "ConfencingPro API",
    health: "/healthz",
    usersApi: "/api/v1/users",
  });
});
app.get("/healthz", (_req, res) => {
  const isDatabaseConnected = mongoose.connection.readyState === 1;
  res.status(isDatabaseConnected ? 200 : 503).json({
    status: isDatabaseConnected ? "ok" : "unavailable",
    database: isDatabaseConnected ? "connected" : "disconnected",
  });
});
app.use("/api/v1/users", userRoutes);

connectToSocket(server, frontendOrigins);

const start = async () => {
  const mongoUri = process.env.MONGODB_URI?.trim();
  if (!mongoUri) {
    throw new Error("MONGODB_URI must be set before starting the server.");
  }

  const database = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });
  console.log(`Connected to MongoDB host ${database.connection.host}`);

  server.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
};

start().catch((error) => {
  console.error("Backend startup failed:", error.message);
  process.exitCode = 1;
});