import http from "node:http";
import mongoose from "mongoose";
import app from "./app.js";
import { config, validateEnv } from "./config/env.js";
import { initializeSocketServer } from "./socket/socketHandler.js";

const startServer = async () => {
  try {
    validateEnv();
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    const httpServer = http.createServer(app);
    const io = initializeSocketServer(httpServer);
    app.set("io", io);

    const shutdown = (signal) => {
      console.log(`Received ${signal}. Shutting down gracefully...`);
      io.close(() => {
        httpServer.close(async () => {
          try {
            await mongoose.connection.close();
          } catch {
            // Ignore close errors during shutdown
          }
          process.exit(0);
        });
      });

      setTimeout(() => {
        process.exit(1);
      }, 10000).unref();
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("unhandledRejection", (reason) => {
      console.error(
        "Unhandled promise rejection:",
        reason instanceof Error ? reason.message : reason
      );
    });

    httpServer.listen(config.port, () => {
      console.log(`Server running on port ${config.port}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
};

startServer();
