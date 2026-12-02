import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth-routes.js";
import eventRoutes from "./routes/event-routes.js";

const app = express();

app.use(cors());
app.use(express.json()); // body -> req.body

// 1. Health-check endpoint'i (diğer route'lardan önce eklenir)
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString(),
    student: "2416501004" // Öğrenci numaran
  });
});

// 2. Kimlik Doğrulama Rotaları
app.use("/auth", authRoutes);

// 3. Etkinlik Rotaları
app.use("/events", eventRoutes);

// 4. Eşleşmeyen rotalar için 404 Yakalayıcı
app.use((req, res) => {
  res.status(404).json({ error: { message: "Route not found" } });
});

// 5. Hata Yakalayıcı
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ error: { message: "Invalid JSON body" } });
  }
  const status = typeof err?.status === "number" ? err.status : 500;
  return res.status(status).json({ error: { message: err?.message || "Internal server error" } });
});

export default app;