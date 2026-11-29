import { createSlice } from "@reduxjs/toolkit";

const conversationSlice = createSlice({
  name: "conversation",
  initialState: {
    conversations: [],
    selectedConversation: null,
  },
  reducers: {
    setConversation: (state, action) => {
      state.conversations = action.payload || [];
    },
    addConversation: (state, action) => {
      if (action.payload) {
        // Prevent duplicate entries
        const id = action.payload._id || action.payload.id;
        state.conversations = [
          action.payload,
          ...state.conversations.filter(
            (c) => (c._id || c.id) !== id
          ),
        ];
      }
    },
    setSelectedConversation: (state, action) => {
      state.selectedConversation = action.payload;
    },
    updateConversationTitle: (state, action) => {
      const { id, title } = action.payload || {};
      const conv = state.conversations.find((c) => (c._id || c.id) === id);
      if (conv) {
        conv.title = title;
      }
      if (
        state.selectedConversation &&
        (state.selectedConversation._id || state.selectedConversation.id) === id
      ) {
        state.selectedConversation.title = title;
      }
    },
  },
});

export const {
  setConversation,
  addConversation,
  setSelectedConversation,
  updateConversationTitle,
} = conversationSlice.actions;

export default conversationSlice.reducer;
