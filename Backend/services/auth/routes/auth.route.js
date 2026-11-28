import { login, logout } from "../controllers/auth.controllers.js";

const registerAuthRoutes = (server) => {
  server.route("post", "/login", login);
  server.route("get","/logout",logout);
};

export default registerAuthRoutes;
