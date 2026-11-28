import axios from "axios";
import { graph } from "../graph/workflow.js";
import { addMessage } from "../config/memory.js";

export const agent = async (req, res) => {
  try {
    const { conversationId, prompt } = req.body;
    const file = req.file;
    await axios.post(`${process.env.CHAT_SERVICE_URL}/save-message`, {
      conversationId,
      role: "user",
      content: prompt,
    });
    const result = await graph.invoke({
      prompt,
      conversationId,
      file,
    });
    const response = result.aiResponse;
    await addMessage(conversationId, "user", prompt);
    await addMessage(conversationId, "ai", response);
    await axios.post(`${process.env.CHAT_SERVICE_URL}/save-message`, {
      conversationId,
      role: "ai",
      content: response,
    });

    return res.status(200).json(response);
  } catch (error) {
    return res.status(500).json({ message: "Internal server error", error });
  }
};
