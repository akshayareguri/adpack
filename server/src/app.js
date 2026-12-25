import cors from "cors";
import express from "express";
import campaignRoutes from "./routes/campaignRoutes.js";
import optimizerRoutes from "./routes/optimizerRoutes.js";

const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
];

function getAllowedOrigins() {
  if (!process.env.CORS_ORIGIN) {
    return DEFAULT_ALLOWED_ORIGINS;
  }

  return process.env.CORS_ORIGIN.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

/**
 * Creates and configures the Express application without binding to a port.
 */
export function createApp() {
  const app = express();
  const allowedOrigins = new Set(getAllowedOrigins());

  app.disable("x-powered-by");

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      methods: ["GET", "POST", "OPTIONS"],
      allowedHeaders: ["Content-Type"],
    })
  );

  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.status(200).json({
      status: "ok",
      service: "parcelpack-api",
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/api/campaigns", campaignRoutes);
  app.use("/api", optimizerRoutes);

  app.use((_req, res) => {
    res.status(404).json({
      error: "Endpoint not found.",
    });
  });

  app.use((err, _req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({
        error: "Invalid JSON payload.",
      });
    }

    if (err?.type === "entity.too.large") {
      return res.status(413).json({
        error: "Request payload is too large.",
      });
    }

    if (
      err?.expose &&
      Number.isInteger(err?.status) &&
      err.status >= 400 &&
      err.status < 500
    ) {
      return res.status(err.status).json({
        error: err.message,
      });
    }

    return res.status(500).json({
      error: "Internal server error.",
    });
  });

  return app;
}

const app = createApp();
export default app;
