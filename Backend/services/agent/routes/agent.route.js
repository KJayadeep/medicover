import { agent } from "../controllers/agent.controller.js";
import multer from "../config/multer.js";

const registerAgentRoutes = (server) => {
  server.route("post", "/chat", multer.single("file"), agent);
};

export default registerAgentRoutes;
