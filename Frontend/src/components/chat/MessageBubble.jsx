import { Bot, UserRound, Image as ImageIcon, FileText, Video as VideoIcon, Paperclip } from "lucide-react";

/**
 * Basic Markdown/Text Formatter to render clinical bullet points,
 * bold headers, and line breaks cleanly without external packages.
 */
const FormattedMessageContent = ({ text }) => {
  if (!text) return null;

  // Split into lines
  const lines = text.split("\n");

  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();

        // Handle horizontal divider
        if (trimmed === "---") {
          return <hr key={idx} className="my-2 border-gray-200" />;
        }

        // Handle bullet points
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          const itemText = trimmed.substring(2);
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
              <span>{renderBoldSpans(itemText)}</span>
            </div>
          );
        }

        // Handle numbered lists (e.g., "1. ")
        const numberedMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
        if (numberedMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="font-semibold text-teal-600">
                {numberedMatch[1]}.
              </span>
              <span>{renderBoldSpans(numberedMatch[2])}</span>
            </div>
          );
        }

        // Handle markdown subheaders (e.g., "### Header" or "## Header")
        if (trimmed.startsWith("### ")) {
          return (
            <h4 key={idx} className="mt-2 font-bold text-gray-900">
              {renderBoldSpans(trimmed.substring(4))}
            </h4>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h3 key={idx} className="mt-2 text-base font-bold text-gray-900">
              {renderBoldSpans(trimmed.substring(3))}
            </h3>
          );
        }

        // Handle empty line spacing
        if (!trimmed) {
          return <div key={idx} className="h-1.5" />;
        }

        // Normal paragraph line
        return <p key={idx}>{renderBoldSpans(line)}</p>;
      })}
    </div>
  );
};

/**
 * Helper to parse **bold text** within string tokens.
 */
const renderBoldSpans = (str) => {
  if (!str.includes("**")) return str;

  const parts = str.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
};

const MessageBubble = ({ message, userAvatar, userName }) => {
  // Normalize user roles: "user", "patient", "sender: user" -> user bubble
  // "ai", "doctor", "assistant", "bot" -> AI assistant bubble
  const roleLower = String(message.role || message.sender || "").toLowerCase();
  const isUser =
    roleLower === "user" ||
    roleLower === "patient" ||
    message.role === "user" ||
    message.sender === "user";

  const isTyping = message.isTyping;

  const messageTime = message.createdAt
    ? new Date(message.createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <div
      className={`flex items-start gap-3 transition-opacity duration-200 ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      {/* AI Bot Avatar */}
      {!isUser && (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 shadow-2xs">
          <Bot size={19} />
        </div>
      )}

      {/* Bubble Container */}
      <div
        className={`relative flex max-w-[88%] flex-col gap-2 rounded-2xl px-4 py-3 sm:max-w-[78%] ${
          isUser
            ? "rounded-tr-xs bg-teal-600 text-white shadow-xs"
            : "rounded-tl-xs border border-gray-100 bg-white text-gray-800 shadow-xs"
        }`}
      >
        {/* Animated Typing Indicator */}
        {isTyping ? (
          <div className="flex items-center gap-1.5 py-1">
            <span className="h-2 w-2 animate-bounce rounded-full bg-teal-500 [animation-delay:-0.3s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-teal-500 [animation-delay:-0.15s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-teal-500" />
            <span className="ml-2 text-xs font-medium text-gray-400">
              Analyzing clinical query...
            </span>
          </div>
        ) : (
          <>
            {/* Text Content */}
            {message.content || message.text ? (
              isUser ? (
                <p className="whitespace-pre-wrap break-words text-sm leading-6">
                  {message.content || message.text}
                </p>
              ) : (
                <FormattedMessageContent
                  text={message.content || message.text}
                />
              )
            ) : null}

            {/* Attached File Display */}
            {message.file && (
              <div
                className={`mt-1 overflow-hidden rounded-xl border p-2 text-xs ${
                  isUser
                    ? "border-teal-500/50 bg-teal-700/40 text-teal-50"
                    : "border-gray-200 bg-gray-50 text-gray-700"
                }`}
              >
                {/* Image Preview */}
                {message.file.preview ||
                (message.file.type &&
                  message.file.type.startsWith("image/")) ? (
                  <div className="space-y-1.5">
                    {message.file.preview && (
                      <img
                        src={message.file.preview}
                        alt="Medical Attachment"
                        className="max-h-52 w-full rounded-lg object-contain bg-black/5"
                      />
                    )}
                    <div className="flex items-center gap-2">
                      <ImageIcon size={14} className="shrink-0" />
                      <span className="truncate font-medium">
                        {message.file.name || "Attached Image"}
                      </span>
                    </div>
                  </div>
                ) : message.file.name?.endsWith(".pdf") ||
                  message.file.type?.includes("pdf") ? (
                  /* PDF File Card */
                  <div className="flex items-center gap-2.5 py-0.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-500">
                      <FileText size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">
                        {message.file.name || "Medical Report.pdf"}
                      </p>
                      <span className="text-[10px] opacity-75">
                        PDF Clinical Document
                      </span>
                    </div>
                  </div>
                ) : message.file.name?.endsWith(".mp4") ||
                  message.file.type?.startsWith("video/") ? (
                  /* Video File Card */
                  <div className="flex items-center gap-2.5 py-0.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500">
                      <VideoIcon size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">
                        {message.file.name || "Clinical Video"}
                      </p>
                      <span className="text-[10px] opacity-75">
                        Video File
                      </span>
                    </div>
                  </div>
                ) : (
                  /* Generic File Card */
                  <div className="flex items-center gap-2 py-0.5">
                    <Paperclip size={14} className="shrink-0" />
                    <span className="truncate font-medium">
                      {message.file.name || "Attached File"}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Optional Timestamp */}
            {messageTime && (
              <span
                className={`self-end text-[10px] select-none ${
                  isUser ? "text-teal-100" : "text-gray-400"
                }`}
              >
                {messageTime}
              </span>
            )}
          </>
        )}
      </div>

      {/* User Avatar */}
      {isUser && (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-teal-100 bg-teal-50 text-teal-700 shadow-2xs">
          {userAvatar ? (
            <img
              src={userAvatar}
              alt="User"
              className="h-full w-full rounded-xl object-cover"
            />
          ) : (
            <span className="text-xs font-bold uppercase">
              {userName?.charAt(0) || <UserRound size={17} />}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default MessageBubble;
