import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

export default function XYZAIWidget({
  userId,
  role = 'student',
  language = 'en',
  onEscalate,
  serverUrl = 'http://localhost:5000',
  token,
  theme = 'light'
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!userId || !token) return;

    // Connect to WebSocket with auto-reconnection
    const socket = io(serverUrl, {
      auth: { token },
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      socket.emit('session-start', { language });
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('chat-response', (data) => {
      setMessages(prev => [...prev, { id: Date.now(), role: 'assistant', content: data.message }]);
    });

    socket.on('escalation-created', (data) => {
      if (onEscalate) onEscalate(data);
    });

    return () => {
      socket.disconnect();
    };
  }, [userId, token, serverUrl, language, onEscalate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || !isConnected) return;

    setMessages(prev => [...prev, { id: Date.now(), role: 'user', content: input }]);
    socketRef.current?.emit('chat-message', { message: input, language });
    setInput('');
  };

  const handleEscalate = () => {
    socketRef.current?.emit('escalate', { reason: 'Requested human assistance via SDK', priority: 'normal' });
  };

  const isDark = theme === 'dark';

  return (
    <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 9999, fontFamily: 'sans-serif' }}>
      {isOpen && (
        <div style={{
          width: '350px',
          height: '500px',
          backgroundColor: isDark ? '#1e293b' : '#ffffff',
          color: isDark ? '#f8fafc' : '#0f172a',
          borderRadius: '16px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
          display: 'flex',
          flexDirection: 'column',
          marginBottom: '16px',
          overflow: 'hidden',
          border: isDark ? '1px solid #334155' : '1px solid #e2e8f0'
        }}>
          {/* Header */}
          <div style={{
            padding: '16px',
            backgroundColor: isDark ? '#0f172a' : '#f8fafc',
            borderBottom: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <div style={{ fontWeight: 'bold' }}>XYZ AI Assistant</div>
              <div style={{ fontSize: '12px', color: isConnected ? '#10b981' : '#ef4444' }}>
                {isConnected ? '● Online' : '● Reconnecting...'}
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '18px' }}
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', opacity: 0.5, marginTop: '20px' }}>Ask me anything!</div>
            )}
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '80%',
                  padding: '10px 14px',
                  borderRadius: '12px',
                  backgroundColor: msg.role === 'user' ? '#4f46e5' : (isDark ? '#334155' : '#f1f5f9'),
                  color: msg.role === 'user' ? '#ffffff' : 'inherit',
                  fontSize: '14px'
                }}>
                  {msg.content}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div style={{ padding: '12px', borderTop: isDark ? '1px solid #334155' : '1px solid #e2e8f0' }}>
            <form onSubmit={handleSend} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <input 
                type="text" 
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Type a message..."
                disabled={!isConnected}
                style={{
                  flex: 1, padding: '10px', borderRadius: '8px', 
                  border: isDark ? '1px solid #475569' : '1px solid #cbd5e1',
                  background: isDark ? '#0f172a' : '#ffffff',
                  color: 'inherit',
                  outline: 'none'
                }}
              />
              <button 
                type="submit" 
                disabled={!input.trim() || !isConnected}
                style={{
                  padding: '10px 16px', borderRadius: '8px', border: 'none',
                  backgroundColor: '#4f46e5', color: '#fff', cursor: 'pointer',
                  opacity: (!input.trim() || !isConnected) ? 0.5 : 1
                }}
              >
                Send
              </button>
            </form>
            <button 
              onClick={handleEscalate}
              type="button"
              style={{
                width: '100%', padding: '6px', fontSize: '12px', borderRadius: '6px', border: 'none',
                backgroundColor: 'transparent', color: '#64748b', cursor: 'pointer', textDecoration: 'underline'
              }}
            >
              Speak to a Human
            </button>
          </div>
        </div>
      )}

      {/* FAB */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '60px', height: '60px', borderRadius: '30px', border: 'none',
          backgroundColor: '#4f46e5', color: '#ffffff', cursor: 'pointer',
          boxShadow: '0 4px 14px rgba(79, 70, 229, 0.4)', fontSize: '24px',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}
      >
        {isOpen ? '✕' : '💬'}
      </button>
    </div>
  );
}
