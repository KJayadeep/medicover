import { Bot, Plus, Sparkles } from "lucide-react";

const ChatHeader = ({ onNewChat, activeConversation, loading }) => {
  const title = activeConversation?.title || "Medicover AI Assistant";

  return (
    <div className="flex items-center justify-between border-b border-gray-100 bg-white px-4 py-3.5 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 shadow-sm">
          <Bot size={24} />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="truncate font-semibold text-gray-900">{title}</h2>
            {loading && (
              <span className="flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-600">
                <Sparkles size={12} className="animate-spin" />
                Thinking
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-emerald-100" />
            <span className="text-xs text-gray-500">
              Clinical Triage & Consultation Assistant
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onNewChat}
        className="flex shrink-0 items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 shadow-xs transition hover:border-teal-200 hover:bg-teal-50/50 hover:text-teal-700 active:scale-[0.98]"
        title="Start a new consultation"
      >
        <Plus size={16} />
        <span className="hidden sm:inline">New Consultation</span>
      </button>
    </div>
  );
};

export default ChatHeader;
