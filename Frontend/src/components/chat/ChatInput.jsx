import { useRef, useEffect } from "react";
import {
  Send,
  Paperclip,
  Image as ImageIcon,
  FileText,
  Video as VideoIcon,
  X,
  Loader2,
} from "lucide-react";

const ChatInput = ({
  input,
  setInput,
  onSend,
  selectedFile,
  setSelectedFile,
  loading,
  disabled,
}) => {
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  // Auto-resize textarea based on input content
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        140
      )}px`;
    }
  }, [input]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const mime = (file.type || "").toLowerCase();
    const name = (file.name || "").toLowerCase();

    const isImage = mime.startsWith("image/") || /\.(jpg|jpeg|png|webp|gif|bmp|tiff|heic)$/i.test(name);
    const isPdf = mime.includes("pdf") || name.endsWith(".pdf");
    const isVideo = mime.startsWith("video/") || /\.(mp4|mov|avi|mkv|webm)$/i.test(name);

    if (!isImage && !isPdf && !isVideo) {
      alert("Please select a medical image (JPG, PNG, WebP), PDF report, or video.");
      e.target.value = "";
      return;
    }

    // Attach preview URL for images
    const preview = isImage ? URL.createObjectURL(file) : null;
    file.preview = preview;
    file.category = isImage ? "image" : isPdf ? "pdf" : "video";

    setSelectedFile(file);
    e.target.value = "";
  };

  const handleRemoveFile = () => {
    if (selectedFile?.preview) {
      URL.revokeObjectURL(selectedFile.preview);
    }
    setSelectedFile(null);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if ((input.trim() || selectedFile) && !loading && !disabled) {
        onSend(e);
      }
    }
  };

  const canSubmit = (input.trim() || selectedFile) && !loading && !disabled;

  return (
    <div className="border-t border-gray-100 bg-white px-3 py-3.5 sm:px-6">
      <div className="mx-auto max-w-3xl">
        {/* Selected File Chip */}
        {selectedFile && (
          <div className="mb-2.5 flex items-center justify-between rounded-xl border border-teal-200/70 bg-teal-50/70 px-3 py-2">
            <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-teal-800">
              {selectedFile.preview ? (
                <img
                  src={selectedFile.preview}
                  alt="Thumb"
                  className="h-7 w-7 rounded-md object-cover border border-teal-200"
                />
              ) : selectedFile.category === "pdf" ? (
                <FileText size={16} className="text-rose-500 shrink-0" />
              ) : selectedFile.category === "video" ? (
                <VideoIcon size={16} className="text-indigo-600 shrink-0" />
              ) : (
                <ImageIcon size={16} className="text-teal-600 shrink-0" />
              )}
              <span className="truncate">{selectedFile.name}</span>
            </div>

            <button
              type="button"
              onClick={handleRemoveFile}
              className="rounded-md p-1 text-gray-400 hover:bg-teal-100 hover:text-red-500 transition"
              aria-label="Remove attachment"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {/* Input Bar Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (canSubmit) onSend(e);
          }}
          className="flex items-end gap-2 rounded-2xl border border-gray-200 bg-gray-50/70 p-2 transition focus-within:border-teal-400 focus-within:bg-white focus-within:ring-3 focus-within:ring-teal-100/60"
        >
          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,application/pdf,video/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Attachment Button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading || disabled}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-gray-500 transition hover:bg-gray-200/80 hover:text-teal-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Attach medical document or image"
            title="Attach clinical image, PDF lab report, or video"
          >
            <Paperclip size={20} />
          </button>

          {/* Text Area */}
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder="Describe symptoms, ask questions, or attach medical reports..."
            rows={1}
            className="max-h-36 min-h-10 flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-gray-800 outline-none placeholder:text-gray-400 disabled:opacity-50"
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={!canSubmit}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs transition hover:bg-teal-700 active:scale-95 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none"
            aria-label="Send message"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Send size={18} />
            )}
          </button>
        </form>

        <p className="mt-2 text-center text-[11px] text-gray-400">
          Medicover AI provides informational clinical guidance and is not a substitute for professional medical diagnosis.
        </p>
      </div>
    </div>
  );
};

export default ChatInput;
