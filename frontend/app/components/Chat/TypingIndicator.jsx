'use client';

export default function TypingIndicator({ agentName = 'AI' }) {
  return (
    <div className="flex items-start gap-3 animate-fade-in">
      {/* Avatar circle */}
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500/30 to-purple-500/30 flex items-center justify-center">
        <span className="text-sm">🤖</span>
      </div>

      {/* Typing bubble */}
      <div className="msg-assistant px-4 py-3 max-w-[120px]">
        <div className="flex items-center gap-1.5">
          <span className="typing-dot" />
          <span className="typing-dot" />
          <span className="typing-dot" />
        </div>
        <span className="sr-only">{agentName} is typing</span>
      </div>
    </div>
  );
}
