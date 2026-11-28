import api from "../utils/axios.js";

export const createConversation = async () => {
  try {
    const { data } = await api.get("/chat/get-conversations");
    return data;
  } catch (error) {
    console.log(error);
    return [];
  }
};
