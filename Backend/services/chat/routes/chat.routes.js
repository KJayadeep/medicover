import {
  createConversation,
  updateConversation,
  saveMessage,
  getMessages,
  getConversation,
} from "../controllers/chat.controller.js";

const registerChatRoutes = (server) => {
  server.route("get", "/create-conversation", createConversation);
  server.route("get", "/get-conversations", getConversation);
  server.route("post", "/save-message", saveMessage);
  server.route("post", "/update-conversation", updateConversation);
  server.route("get", "/get-messages/:conversationId", getMessages);
};

export default registerChatRoutes;
