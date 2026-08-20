'use client';
import { useRef, useEffect } from 'react';
import TypingIndicator from './TypingIndicator';

function formatTime(dateStr) {
  try {
    const d = dateStr ? new Date(dateStr) : new Date();
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function MessageBubble({ message }) {
  const isUser = message.role === 'user';

  return (
    <div
      className={`flex items-end gap-2.5 animate-slide-up ${
        isUser ? 'flex-row-reverse' : 'flex-row'
      }`}
    >
      {/* Avatar */}
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500/30 to-purple-500/30 flex items-center justify-center shadow-lg">
          <span className="text-sm">🤖</span>
        </div>
      )}

      {/* Bubble */}
      <div
        className={`relative max-w-[80%] sm:max-w-[70%] px-4 py-2.5 text-sm leading-relaxed ${
          isUser ? 'msg-user' : 'msg-assistant'
        }`}
      >
        {/* Content — supports markdown-like formatting */}
        <div className="whitespace-pre-wrap break-words">
          {message.content}
        </div>

        {/* Timestamp */}
        <div
          className={`text-[10px] mt-1 ${
            isUser ? 'text-indigo-200/60 text-right' : 'text-surface-500'
          }`}
        >
          {formatTime(message.timestamp)}
        </div>
      </div>
    </div>
  );
}

export default function MessageList({ messages = [], isTyping = false, agentName = 'AI' }) {
  const bottomRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  if (messages.length === 0 && !isTyping) {
    return (
      <div className="flex-1 flex items-center justify-center text-center px-4">
        <div className="animate-fade-in">
          <div className="text-5xl mb-4">💬</div>
          <p className="text-surface-400 text-sm">
            Start a conversation! Ask about attendance, grades, timetable, or events.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-3 sm:px-5 py-4 space-y-4">
      {messages.map((msg, idx) => (
        <MessageBubble key={msg.id || idx} message={msg} />
      ))}

      {isTyping && <TypingIndicator agentName={agentName} />}

      <div ref={bottomRef} />
    </div>
  );
}
