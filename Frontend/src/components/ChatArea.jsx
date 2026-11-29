import { useEffect, useRef, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import api from "../utils/axios.js";
import { createConversation } from "../features/createConversation.js";
import {
  addConversation,
  setSelectedConversation,
  updateConversationTitle,
} from "../redux/conversationSlice.js";

import ChatHeader from "./chat/ChatHeader.jsx";
import WelcomeScreen from "./chat/WelcomeScreen.jsx";
import MessageBubble from "./chat/MessageBubble.jsx";
import ChatInput from "./chat/ChatInput.jsx";

const ChatArea = () => {
  const dispatch = useDispatch();

  // Redux state
  const { selectedConversation } = useSelector(
    (state) => state.conversation || {}
  );
  const currentUser = useSelector((state) => state.user?.userData);

  // Local state
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchingHistory, setFetchingHistory] = useState(false);

  const messagesEndRef = useRef(null);
  const activeConvId = selectedConversation?._id || selectedConversation?.id;

  // Auto-scroll to latest message
  const scrollToBottom = useCallback((behavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  }, []);

  useEffect(() => {
    scrollToBottom("smooth");
  }, [messages, loading, scrollToBottom]);

  // Load message history whenever selected conversation changes
  useEffect(() => {
    let isMounted = true;

    const fetchHistory = async () => {
      if (!activeConvId) {
        setMessages([]);
        return;
      }

      try {
        setFetchingHistory(true);
        const { data } = await api.get(`/chat/get-messages/${activeConvId}`);

        if (isMounted) {
          if (Array.isArray(data)) {
            // Normalize backend messages to standard format
            // Maps "patient" / "user" -> "user", and "doctor" / "ai" -> "ai"
            const formatted = data.map((msg) => {
              const rawRole = String(msg.role || msg.sender || "").toLowerCase();
              const isUserRole = rawRole === "user" || rawRole === "patient";

              return {
                id: msg._id || msg.id || Math.random().toString(),
                role: isUserRole ? "user" : "ai",
                content: msg.content || msg.text || "",
                createdAt: msg.createdAt,
              };
            });
            setMessages(formatted);
          } else {
            setMessages([]);
          }
        }
      } catch (error) {
        console.error("Error loading conversation messages:", error);
        if (isMounted) setMessages([]);
      } finally {
        if (isMounted) setFetchingHistory(false);
      }
    };

    fetchHistory();

    return () => {
      isMounted = false;
    };
  }, [activeConvId]);

  // Start a new chat consultation
  const handleNewChat = () => {
    dispatch(setSelectedConversation(null));
    setMessages([]);
    setInput("");
    setSelectedFile(null);
  };

  // Send message to AI Agent
  const handleSend = async (e) => {
    if (e?.preventDefault) e.preventDefault();

    const textToSend = input.trim();
    const fileToSend = selectedFile;

    if (!textToSend && !fileToSend) return;
    if (loading) return;

    // Reset input state immediately for fluid UX
    setInput("");
    setSelectedFile(null);

    // Optimistically create user message object
    const userMessageId = `user-${Date.now()}`;
    const userMessage = {
      id: userMessageId,
      role: "user",
      content: textToSend,
      file: fileToSend
        ? {
            name: fileToSend.name,
            type: fileToSend.type,
            preview: fileToSend.preview || null,
          }
        : null,
      createdAt: new Date().toISOString(),
    };

    // Temporary typing indicator
    const typingIndicatorId = `typing-${Date.now()}`;
    const typingIndicator = {
      id: typingIndicatorId,
      role: "ai",
      isTyping: true,
    };

    setMessages((prev) => [...prev, userMessage, typingIndicator]);
    setLoading(true);

    try {
      let targetConvId = activeConvId;

      // 1. Ensure a conversation exists; create one automatically if not
      if (!targetConvId) {
        const newConv = await createConversation();
        if (newConv && (newConv._id || newConv.id)) {
          targetConvId = newConv._id || newConv.id;
          dispatch(addConversation(newConv));
          dispatch(setSelectedConversation(newConv));
        }
      }

      // Update conversation title if this is the first message
      if (
        targetConvId &&
        messages.length === 0 &&
        textToSend
      ) {
        const generatedTitle =
          textToSend.slice(0, 36) + (textToSend.length > 36 ? "..." : "");
        api
          .post("/chat/update-conversation", {
            conversationId: targetConvId,
            title: generatedTitle,
          })
          .catch((err) => console.warn("Title auto-update error:", err));

        dispatch(
          updateConversationTitle({
            id: targetConvId,
            title: generatedTitle,
          })
        );
      }

      // 2. Prepare payload for Agent API (supports text + files via multipart form)
      let response;
      if (fileToSend) {
        const formData = new FormData();
        formData.append("prompt", textToSend || `Analyze attached ${fileToSend.name}`);
        if (targetConvId) formData.append("conversationId", targetConvId);
        formData.append("file", fileToSend);

        response = await api.post("/agent/chat", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        response = await api.post("/agent/chat", {
          prompt: textToSend,
          conversationId: targetConvId,
        });
      }

      const aiReply =
        typeof response?.data === "string"
          ? response.data
          : response?.data?.aiResponse ||
            response?.data?.content ||
            response?.data?.finalResponse ||
            "Analysis complete.";

      const aiMessage = {
        id: `ai-${Date.now()}`,
        role: "ai",
        content: aiReply,
        createdAt: new Date().toISOString(),
      };

      // Replace typing indicator with actual AI reply
      setMessages((prev) =>
        prev.filter((m) => m.id !== typingIndicatorId).concat(aiMessage)
      );
    } catch (error) {
      console.error("Error sending message to Agent:", error);

      const errorMessage = {
        id: `error-${Date.now()}`,
        role: "ai",
        content:
          "I encountered an issue processing your consultation request. Please check your network connection and try again.",
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) =>
        prev.filter((m) => m.id !== typingIndicatorId).concat(errorMessage)
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100dvh-48px)] min-h-[520px] flex-col overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-sm">
      {/* 1. Header Component */}
      <ChatHeader
        onNewChat={handleNewChat}
        activeConversation={selectedConversation}
        loading={loading}
      />

      {/* 2. Messages & Conversation View */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
        {fetchingHistory ? (
          <div className="flex h-full items-center justify-center">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <span className="h-2 w-2 animate-ping rounded-full bg-teal-500" />
              Loading consultation history...
            </div>
          </div>
        ) : messages.length === 0 ? (
          /* Welcome Screen with Clinical Suggestions */
          <WelcomeScreen
            onSelectSuggestion={(question) => {
              setInput(question);
            }}
            userName={currentUser?.name || currentUser?.displayName}
          />
        ) : (
          /* Message List */
          <div className="mx-auto flex max-w-3xl flex-col gap-5">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                userAvatar={
                  currentUser?.photoURL ||
                  currentUser?.avatar ||
                  currentUser?.profilePicture
                }
                userName={
                  currentUser?.name ||
                  currentUser?.displayName ||
                  currentUser?.email
                }
              />
            ))}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* 3. Input Area Component */}
      <ChatInput
        input={input}
        setInput={setInput}
        onSend={handleSend}
        selectedFile={selectedFile}
        setSelectedFile={setSelectedFile}
        loading={loading}
        disabled={fetchingHistory}
      />
    </div>
  );
};

export default ChatArea;
