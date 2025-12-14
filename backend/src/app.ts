import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import authRoutes from "./routes/auth";
import sweetRoutes from "./routes/sweet";

// Initialize express app
const app = express();
app.use(express.json());

// Enable CORS for development: allow requests from the frontend origin.
// Configure FRONTEND_URL in env to restrict access in non-dev environments.
const allowedOrigins = [process.env.FRONTEND_URL, 'http://localhost:3001', 'http://localhost:3000'].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, cb) => {
      // Allow requests with no origin (like curl, mobile apps) or from allowed origins
      if (!origin || allowedOrigins.indexOf(origin) !== -1) return cb(null, true);
      return cb(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// Register routes
app.use("/api/auth", authRoutes);
app.use("/api", sweetRoutes);

// Health check route
app.get("/health", (_req: Request, res: Response) => {
  res.json({ message: "OK", status: "healthy", timestamp: new Date() });
});

// Error Handling Middleware (catch-all for unhandled errors)
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err); // Log error details for debugging
  res.status(500).json({ message: "Something went wrong, please try again later." });
});

// Helpful debug output for dev: print allowed origins
if (process.env.NODE_ENV !== 'production') {
  console.log("CORS allowed origins:", allowedOrigins);
}

// Debug: list registered routes when running tests (helpful to diagnose 404s)
if (process.env.NODE_ENV === "test") {
  console.log(
    "Registered routes:",
    app._router?.stack
      .filter((r: any) => r.route)
      .map((r: any) => `${Object.keys(r.route.methods).join(",")} ${r.route.path}`)
  );
}

export default app;
