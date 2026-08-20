import { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';

/**
 * useXYZAI — React hook for XYZ AI School Assistant
 *
 * @param {Object} config
 * @param {string} config.serverUrl  — Backend WebSocket URL
 * @param {string} config.token      — JWT auth token
 * @param {string} config.language   — Language code (default: 'en')
 */
export function useXYZAI({ serverUrl = 'http://localhost:5000', token, language = 'en' }) {
  const [isConnected, setIsConnected] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [agentConfig, setAgentConfig] = useState(null);
  const [error, setError] = useState(null);
  const socketRef = useRef(null);

  // Connect
  useEffect(() => {
    if (!token) return;

    const socket = io(serverUrl, {
      auth: { token },
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      setError(null);
      socket.emit('session-start', { language });
    });

    socket.on('disconnect', () => setIsConnected(false));
    socket.on('connect_error', (err) => setError(err.message));

    socket.on('session-started', (data) => {
      setSessionId(data.sessionId);
      setAgentConfig(data.agent);
    });

    socket.on('typing', (data) => setIsTyping(data.isTyping));

    socket.on('chat-response', (data) => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'assistant',
          content: data.message,
          timestamp: data.timestamp,
          metadata: data.metadata,
        },
      ]);
      setIsTyping(false);
    });

    socket.on('chat-error', (data) => {
      setError(data.error);
      setIsTyping(false);
    });

    socket.on('escalation-created', (data) => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'assistant',
          content: `🔔 ${data.message}`,
          timestamp: new Date().toISOString(),
        },
      ]);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [serverUrl, token, language]);

  // Send message
  const sendMessage = useCallback((text) => {
    if (!socketRef.current || !text.trim()) return;

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        role: 'user',
        content: text,
        timestamp: new Date().toISOString(),
      },
    ]);

    socketRef.current.emit('chat-message', {
      message: text,
      language,
      sessionId,
    });

    setIsTyping(true);
  }, [language, sessionId]);

  // Escalate
  const escalate = useCallback((reason, priority = 'normal') => {
    socketRef.current?.emit('escalate', { reason, priority });
  }, []);

  // Clear messages
  const clearMessages = useCallback(() => setMessages([]), []);

  return {
    isConnected,
    sessionId,
    messages,
    isTyping,
    agentConfig,
    error,
    sendMessage,
    escalate,
    clearMessages,
  };
}

export default useXYZAI;
