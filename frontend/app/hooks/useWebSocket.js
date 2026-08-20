import { useEffect, useRef, useState, useCallback } from 'react';
import io from 'socket.io-client';

export function useWebSocket({ userId, role, language = 'en' }) {
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:5001';
    
    socketRef.current = io(wsUrl, {
      query: { userId, role, language },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current.on('connect', () => {
      setIsConnected(true);
    });

    socketRef.current.on('disconnect', () => {
      setIsConnected(false);
    });

    socketRef.current.on('chat-response', (data) => {
      setMessages(prev => [...prev, {
        id: Date.now(),
        role: 'assistant',
        content: data.message,
        timestamp: new Date()
      }]);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [userId, role, language]);

  const sendMessage = useCallback((message, history = []) => {
    if (!socketRef.current || !isConnected) return;
    
    // Optimistically add user message
    setMessages(prev => [...prev, {
      id: Date.now(),
      role: 'user',
      content: message,
      timestamp: new Date()
    }]);

    socketRef.current.emit('chat-message', {
      message,
      userId,
      role,
      language,
      history
    });
  }, [userId, role, language, isConnected]);

  return { isConnected, messages, sendMessage };
}
