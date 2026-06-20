import express from "express";
import path from "path";
import cors from "cors";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { startCron } from "./server/cron";

// Calculate __dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());
  app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

  // --- API Routes ---
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  const { default: apiRoutes } = await import("./server/routes/api.js");
  app.use("/api", apiRoutes);

  // --- Start Cron Jobs ---
  startCron();

  // --- Vite Middleware or Static Served App ---
  if (process.env.NODE_ENV !== "production") {
    // In dev, use Vite's middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // In production, serve the built dist files
    const distPath = path.join(process.cwd(), 'dist');
    // Ensure we don't serve the backend bundled file as a static file mistakenly
    // Express static serves files matching the path.
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
