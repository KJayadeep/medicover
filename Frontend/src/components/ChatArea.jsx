import { useEffect, useRef, useState } from "react";

import {
  Bot,
  Send,
  Paperclip,
  Image,
  Plus,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";

const ChatArea = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Send message
  const handleSend = (e) => {
    e.preventDefault();

    if (!input.trim() && !selectedFile) return;

    const newMessage = {
      id: Date.now(),
      text: input.trim(),
      file: selectedFile
        ? {
            name: selectedFile.name,
            preview: selectedFile.type.startsWith("image/")
              ? URL.createObjectURL(selectedFile)
              : null,
          }
        : null,
      sender: "user",
    };

    setMessages((prev) => [...prev, newMessage]);

    setInput("");
    setSelectedFile(null);
  };

  // Image selection
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
    e.target.value = "";
  };

  // Suggested questions
  const suggestions = [
    "What are the symptoms of diabetes?",
    "How can I improve my sleep?",
    "What causes frequent headaches?",
    "How can I maintain a healthy diet?",
  ];

  const handleNewChat = () => {
    setMessages([]);
    setInput("");
    setSelectedFile(null);
  };

  return (
    <div className="flex h-[calc(100dvh-48px)] min-h-[500px] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
            <Bot size={25} />
          </div>

          <div className="min-w-0">
            <h2 className="truncate font-semibold text-gray-900">
              Medicover AI Assistant
            </h2>

            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-green-500" />

              <span className="text-xs text-gray-500">Medical Assistant</span>
            </div>
          </div>
        </div>

        <button
          onClick={handleNewChat}
          className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
        >
          <Plus size={18} />
          <span className="hidden sm:inline">New Chat</span>
        </button>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
        {messages.length === 0 ? (
          /* Welcome Screen */
          <div className="flex min-h-full flex-col items-center justify-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
              <Sparkles size={32} />
            </div>

            <h2 className="text-center text-2xl font-bold text-gray-900 sm:text-3xl">
              How can I help you today?
            </h2>

            <p className="mt-3 max-w-md text-center text-sm leading-6 text-gray-500">
              Ask me about health, symptoms, medical conditions, wellness, or
              share your medical reports for assistance.
            </p>

            {/* Suggestions */}
            <div className="mt-10 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
              {suggestions.map((question) => (
                <button
                  key={question}
                  onClick={() => setInput(question)}
                  className="rounded-xl border border-gray-200 p-4 text-left text-sm text-gray-600 transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-700"
                >
                  <Sparkles size={16} className="mb-3 text-teal-500" />

                  {question}
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Conversation */
          <div className="mx-auto flex max-w-3xl flex-col gap-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className="flex items-start justify-end gap-3"
              >
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-teal-600 px-4 py-3 text-white sm:max-w-[75%]">
                  {message.text && (
                    <p className="whitespace-pre-wrap break-words text-sm leading-6">
                      {message.text}
                    </p>
                  )}

                  {message.file && (
                    <div className="mt-2">
                      {message.file.preview && (
                        <img
                          src={message.file.preview}
                          alt="Uploaded medical image"
                          className="mb-2 max-h-48 max-w-full rounded-lg object-contain"
                        />
                      )}

                      <div className="flex items-center gap-2 text-xs text-teal-50">
                        <Image size={16} />
                        {message.file.name}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600">
                  <UserRound size={19} />
                </div>
              </div>
            ))}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Section */}
      <div className="border-t border-gray-100 bg-white px-3 py-4 sm:px-6">
        <div className="mx-auto max-w-3xl">
          {/* Selected Image */}
          {selectedFile && (
            <div className="mb-3 flex items-center justify-between rounded-lg bg-teal-50 px-3 py-2">
              <div className="flex min-w-0 items-center gap-2 text-sm text-teal-700">
                <Image size={17} />

                <span className="truncate">{selectedFile.name}</span>
              </div>

              <button
                onClick={() => setSelectedFile(null)}
                className="shrink-0 text-gray-500 hover:text-red-500"
                aria-label="Remove attachment"
              >
                <X size={17} />
              </button>
            </div>
          )}

          <form
            onSubmit={handleSend}
            className="flex items-end gap-2 rounded-2xl border border-gray-200 bg-gray-50 p-2 transition focus-within:border-teal-400 focus-within:ring-2 focus-within:ring-teal-50"
          >
            {/* File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-xl p-2.5 text-gray-500 transition hover:bg-gray-200 hover:text-teal-600"
              aria-label="Upload medical image"
            >
              <Paperclip size={21} />
            </button>

            {/* Text Input */}
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  handleSend(e);
                }
              }}
              placeholder="Ask your medical question..."
              rows={1}
              className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-gray-800 outline-none placeholder:text-gray-400"
            />

            {/* Send Button */}
            <button
              type="submit"
              disabled={!input.trim() && !selectedFile}
              className="rounded-xl bg-teal-600 p-2.5 text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-gray-300"
              aria-label="Send message"
            >
              <Send size={19} />
            </button>
          </form>

          <p className="mt-3 text-center text-[11px] text-gray-400">
            AI-generated information is not a substitute for professional
            medical advice.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChatArea;
