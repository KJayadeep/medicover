import dotenv from "dotenv";
import cpeak, { parseJSON, cookieParser, cors } from "cpeak";
import connectDB from "./config/db.js";
import registerChatRoutes from "./routes/chat.routes.js";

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
  return res.status(200).json({ message: "Chat service is running" });
});

registerChatRoutes(app);

app.listen(process.env.PORT, () => {
  console.log(`Chat service running on port ${process.env.PORT}`);
});
