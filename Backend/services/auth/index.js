import dotenv from "dotenv";
import cpeak, { parseJSON, cookieParser, cors } from "cpeak";
import "./config/firebase.js";
import connectDB from "./config/db.js";
import registerAuthRoutes from "./routes/auth.route.js";

dotenv.config();

// Connect to MongoDB
connectDB();

const server = cpeak();

// Middleware
server.beforeEach(parseJSON());
server.beforeEach(cookieParser());
server.beforeEach(
  cors({
    origin: process.env.FRONTEND_URL || "*",
    credentials: true,
  })
);

server.beforeEach((req, res, next) => {
  console.log("Auth received:", req.method, req.url);
  next();
});

// Routes
registerAuthRoutes(server);

server.route("get", "/", async (req, res) => {
  return res.status(200).json({ message: "Auth service is running" });
});

// Error handling
server.handleErr((error, req, res) => {
  console.error("Auth Service Error:", error);
  if (error && error.status) {
    return res.status(error.status).json({ error: error.message });
  }
  return res.status(500).json({
    error: error?.message || "Internal server error",
  });
});

const PORT = Number(process.env.PORT) || 8001;

server.listen(PORT, () => {
  console.log(`Auth service running on port ${PORT}`);
});

export default server;