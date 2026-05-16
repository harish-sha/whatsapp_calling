import express from "express";
import cors from "cors";

import { env } from "./config/env.js";
import callRoutes from "./routes/call.routes.js";
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();

export const allowedOrigins = [
  "http://localhost:5173",
  "https://localhost:5173",
  "http://192.168.1.29:5173",
  "https://192.168.1.29:5173",
];

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: "10mb" }));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "WhatsApp Calling Backend Running",
  });
});

app.use("/api/call", callRoutes);

app.use(errorHandler);

export default app;
