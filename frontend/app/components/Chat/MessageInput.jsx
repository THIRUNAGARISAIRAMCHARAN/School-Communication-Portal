'use client';

import { useState, useRef, useEffect } from 'react';

export default function MessageInput({
  onSend,
  disabled = false,
  isListening = false,
  onToggleVoice,
  voiceSupported = false,
}) {
  const [text, setText] = useState('');
  const inputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
    inputRef.current?.focus();
  };

  // Auto-focus
  useEffect(() => {
    inputRef.current?.focus();
  }, [disabled]);

  // Handle Shift+Enter for newline vs Enter for send
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-2 flex-1"
    >
      {/* Voice button fallback if passed directly */}
      {voiceSupported && onToggleVoice && (
        <button
          type="button"
          id="voice-toggle-btn"
          onClick={onToggleVoice}
          className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
            isListening
              ? 'bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse'
              : 'bg-surface-800/60 text-surface-400 border border-surface-700/50 hover:bg-surface-700/50 hover:text-surface-200'
          }`}
          title={isListening ? 'Stop listening' : 'Push to talk'}
        >
          {isListening ? (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 6h12v12H6z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          )}
        </button>
      )}

      {/* Text input */}
      <div className="flex-1 relative">
        <textarea
          ref={inputRef}
          id="message-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isListening ? '🎤 Listening...' : 'Type a message...'}
          disabled={disabled || isListening}
          rows={1}
          className="input-glass w-full resize-none min-h-[44px] max-h-[120px] pr-12"
          style={{ height: 'auto' }}
          onInput={(e) => {
            e.target.style.height = 'auto';
            e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
          }}
        />
      </div>

      {/* Send button */}
      <button
        type="submit"
        id="send-btn"
        disabled={!text.trim() || disabled}
        className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:shadow-lg hover:shadow-indigo-500/25 hover:scale-105 active:scale-95"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
        </svg>
      </button>
    </form>
  );
}
