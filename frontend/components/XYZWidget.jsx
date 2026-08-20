'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';

/* ──────────────────────────────────────
   ErrorBoundary Component
   ────────────────────────────────────── */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('XYZWidget crashed:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed bottom-4 right-4 z-50 p-4 bg-red-900/90 border border-red-500 rounded-xl text-white text-sm w-72 shadow-2xl">
          <p className="font-bold mb-1">⚠️ Widget Error</p>
          <p className="opacity-80 text-xs">The chat widget encountered a problem. Please refresh the page.</p>
          <button 
            onClick={() => this.setState({ hasError: false, error: null })}
            className="mt-3 px-3 py-1.5 bg-red-500 hover:bg-red-600 rounded-lg text-xs font-semibold w-full transition-colors"
          >
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ──────────────────────────────────────
   XYZWidget Inner Component
   ────────────────────────────────────── */
function XYZWidgetInner({ user, token, serverUrl = 'http://localhost:5000' }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, isOpen]);

  // WebSocket Connection
  useEffect(() => {
    if (!token) return;

    const socket = io(serverUrl, {
      auth: { token },
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      socket.emit('session-start', { language: 'en' });
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('chat-response', (data) => {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: data.message
      }]);
      setIsTyping(false);
    });

    socket.on('typing', (data) => {
      setIsTyping(data.isTyping);
    });

    socket.on('chat-error', (data) => {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: `Error: ${data.error}`
      }]);
      setIsTyping(false);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token, serverUrl]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || !isConnected) return;

    const text = input.trim();
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', content: text }]);
    setInput('');
    setIsTyping(true);

    socketRef.current?.emit('chat-message', {
      message: text,
      language: 'en'
    });
  };

  return (
    <>
      {/* Expanded chat panel */}
      {isOpen && (
        <div
          className="fixed bottom-20 right-4 sm:right-6 z-[9999] w-[360px] sm:w-[420px] h-[560px] sm:h-[620px] rounded-2xl overflow-hidden shadow-2xl shadow-black/40 border border-surface-700/50 animate-slide-up flex flex-col"
          style={{
            background: 'linear-gradient(145deg, rgba(15, 23, 42, 0.97), rgba(30, 27, 75, 0.97))',
            backdropFilter: 'blur(20px)',
          }}
        >
          {/* Header */}
          <div className="flex-shrink-0 flex items-center justify-between px-4 py-3 border-b border-surface-700/50 bg-black/20">
            <div className="flex items-center gap-2">
              <span className="text-xl">🤖</span>
              <div>
                <div className="text-sm font-semibold text-surface-100 leading-tight">XYZ AI</div>
                <div className="flex items-center gap-1.5 text-[11px] text-surface-400">
                  <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400' : 'bg-red-400'}`} />
                  {isConnected ? 'Online' : 'Reconnecting...'}
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-surface-400 hover:text-surface-200 p-1.5 rounded-lg hover:bg-surface-700/50 transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="text-center py-10 opacity-60">
                <div className="text-4xl mb-2">💬</div>
                <p className="text-sm">Say hello to get started!</p>
              </div>
            )}
            
            {messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`px-4 py-2.5 max-w-[80%] rounded-2xl text-sm ${
                  msg.role === 'user' 
                    ? 'bg-indigo-600 text-white rounded-br-sm' 
                    : 'bg-surface-800 border border-surface-700 text-surface-200 rounded-bl-sm'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-surface-400 text-sm p-2">
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="flex-shrink-0 flex gap-2 p-3 border-t border-surface-700/50 bg-black/20">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={!isConnected}
              placeholder={isConnected ? "Type a message..." : "Reconnecting..."}
              className="flex-1 bg-surface-800 border border-surface-700 text-white rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 transition-colors disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || !isConnected}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-surface-800 disabled:text-surface-500 text-white rounded-xl text-sm font-medium transition-colors"
            >
              Send
            </button>
          </form>
        </div>
      )}

      {/* Floating action button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-4 right-4 sm:right-6 z-[9999] w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 hover:scale-105 transition-transform"
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
      >
        {isOpen ? (
          <span className="text-xl">✕</span>
        ) : (
          <span className="text-2xl">💬</span>
        )}
      </button>
    </>
  );
}

/* ──────────────────────────────────────
   Main Export with Error Boundary
   ────────────────────────────────────── */
export default function XYZWidget(props) {
  return (
    <ErrorBoundary>
      <XYZWidgetInner {...props} />
    </ErrorBoundary>
  );
}
