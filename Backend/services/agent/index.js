import dotenv from "dotenv";
import cpeak, { parseJSON, cookieParser, cors } from "cpeak";
import connectDB from "./config/db.js";
import registerAgentRoutes from "./routes/agent.route.js";

dotenv.config();

connectDB();

const app = cpeak();
app.beforeEach(
  cors({
    origin: process.env.FRONTEND_URL || "*",
    credentials: true,
  }),
);
app.beforeEach(parseJSON());
app.beforeEach(cookieParser());

app.route("get", "/", async (req, res) => {
  return res.status(200).json({ message: "Agent service is running" });
});

registerAgentRoutes(app);

app.listen(process.env.PORT, () => {
  console.log(`Agent service running on port ${process.env.PORT}`);
});
