'use client';
import { useState } from 'react';
import ChatInterface from '../Chat/ChatInterface';

/**
 * XYZ Widget — Floating chat bubble (Intercom-style)
 * Expandable/collapsible overlay on any page.
 */
export default function XYZWidget({ user, token, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Expanded chat panel */}
      {isOpen && (
        <div
          className="fixed bottom-20 right-4 sm:right-6 z-50 w-[360px] sm:w-[420px] h-[560px] sm:h-[620px] rounded-2xl overflow-hidden shadow-2xl shadow-black/40 border border-surface-700/50 animate-slide-up"
          style={{
            background: 'linear-gradient(145deg, rgba(15, 23, 42, 0.97), rgba(30, 27, 75, 0.97))',
            backdropFilter: 'blur(20px)',
          }}
        >
          {/* Close bar */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-surface-700/30">
            <span className="text-xs text-surface-400">XYZ AI Chat</span>
            <button
              onClick={() => setIsOpen(false)}
              className="text-surface-400 hover:text-surface-200 p-1 rounded-lg hover:bg-surface-700/50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
          <div className="h-[calc(100%-36px)]">
            <ChatInterface user={user} token={token} onLogout={onLogout} />
          </div>
        </div>
      )}

      {/* Floating action button */}
      <button
        id="xyz-widget-fab"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-4 right-4 sm:right-6 z-50 w-14 h-14 rounded-2xl widget-fab flex items-center justify-center text-white transition-all"
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
      >
        {isOpen ? (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        )}
      </button>
    </>
  );
}
