import express from "express";
import dotenv from "dotenv";
import morgan from "morgan";
import proxy from "express-http-proxy";
import cors from "cors";
import cookieParser from "cookie-parser";
import protect from "./middleware/auth.middleware.js";
import { getCurrentUser } from "./controllers/user.controller.js";
import { proxyWithHeader } from "./utils/proxyWithheader.js";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 8000;

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  }),
);
app.use(cookieParser());

app.use(morgan("dev"));

app.use((req, res, next) => {
  console.log("Gateway received:", req.method, req.originalUrl);
  next();
});

// Auth Service proxy
app.use("/api/v1/auth", proxy(process.env.AUTH_SERVICE_URL));
app.use("/api/v1/chat", protect, proxyWithHeader(process.env.CHAT_SERVICE_URL));
app.use("/api/v1/agent", protect, proxy(process.env.AGENT_SERVICE_URL));
app.use("/api/v1/me", protect, getCurrentUser);

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});
