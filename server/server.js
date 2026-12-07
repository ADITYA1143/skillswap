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

    httpServer.listen(config.port, () => {
      console.log(`Server running on port ${config.port}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
};

startServer();
