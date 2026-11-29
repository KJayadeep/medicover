import { Sparkles, Activity, FileText, HeartPulse, Brain } from "lucide-react";

const WelcomeScreen = ({ onSelectSuggestion, userName }) => {
  const suggestions = [
    {
      title: "Symptoms & Triage",
      question: "I have had a mild fever and throat pain for 2 days. What should I do?",
      icon: HeartPulse,
      color: "text-rose-500 bg-rose-50",
    },
    {
      title: "Diagnostic Reports",
      question: "Can you help me understand what elevated ALT or AST in a liver panel means?",
      icon: FileText,
      color: "text-blue-500 bg-blue-50",
    },
    {
      title: "Preventive Care",
      question: "What are the earliest warning signs of Type 2 diabetes to watch for?",
      icon: Activity,
      color: "text-amber-500 bg-amber-50",
    },
    {
      title: "Sleep & Fatigue",
      question: "What evidence-based lifestyle changes help reduce frequent migraines and tension headaches?",
      icon: Brain,
      color: "text-teal-500 bg-teal-50",
    },
  ];

  const displayName = userName ? userName.split(" ")[0] : null;

  return (
    <div className="flex min-h-full flex-col items-center justify-center py-6">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 shadow-sm ring-8 ring-teal-50/50">
        <Sparkles size={32} />
      </div>

      <h2 className="text-center text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
        {displayName ? `Hello, ${displayName}` : "Welcome to Medicover"}
      </h2>

      <p className="mt-2.5 max-w-lg text-center text-sm leading-6 text-gray-500">
        Your intelligent clinical companion. Describe your symptoms, ask health questions, or upload medical imaging and lab PDFs for analysis.
      </p>

      {/* Suggestion cards */}
      <div className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-3.5 sm:grid-cols-2">
        {suggestions.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              type="button"
              onClick={() => onSelectSuggestion(item.question)}
              className="group flex flex-col items-start rounded-2xl border border-gray-200/80 bg-white p-4 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-teal-400 hover:bg-teal-50/30 hover:shadow-xs active:translate-y-0"
            >
              <div className="mb-2.5 flex items-center gap-2">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-lg ${item.color}`}
                >
                  <Icon size={15} />
                </div>
                <span className="text-xs font-semibold text-gray-700">
                  {item.title}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-gray-600 group-hover:text-teal-900">
                {item.question}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default WelcomeScreen;
