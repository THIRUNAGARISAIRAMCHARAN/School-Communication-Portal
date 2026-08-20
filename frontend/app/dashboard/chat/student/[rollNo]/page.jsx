'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useWebSocket } from '../../../../hooks/useWebSocket';
import VoiceInput from '../../../../components/Voice/VoiceInput';

export default function StudentChatPage() {
  const router = useRouter();
  const params = useParams();
  const rollNo = params.rollNo || 'CT01';
  
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      router.push('/login');
      return;
    }
    
    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
  }, [router]);

  const { isConnected, sendMessage, messages: wsMessages } = useWebSocket({
    userId: user?.id,
    role: user?.role,
    language: 'en'
  });

  const handleVoiceTranscript = (text) => {
    if (text && text.trim()) {
      setInputMessage(text);
      setTimeout(() => {
        handleSendMessage(text);
      }, 500);
    }
  };

  useEffect(() => {
    if (wsMessages.length > 0) {
      setMessages(wsMessages);
      scrollToBottom();
    }
  }, [wsMessages]);

  const handleSendMessage = async (message) => {
    if (!message || !message.trim() || !user) return;
    
    setIsLoading(true);
    setInputMessage('');
    
    sendMessage(message, messages.slice(-10));
    
    setIsLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(inputMessage);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getBackLink = () => {
    const roleLinks = {
      'teacher': '/dashboard/teacher',
      'admin': '/dashboard/admin'
    };
    return roleLinks[user?.role] || '/dashboard';
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <button
              onClick={() => router.push(getBackLink())}
              className="text-gray-600 hover:text-gray-900 mb-2 inline-block font-medium text-sm"
            >
              ← Back to Dashboard
            </button>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <span>🎓</span>
              <span>Chat with Student ({rollNo})</span>
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
            </p>
          </div>
          <div className="text-sm text-gray-400 bg-white px-3 py-1.5 rounded-lg border border-gray-200">
            <span className="font-medium text-gray-700">{user?.name}</span> • <span className="capitalize">{user?.role}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col" style={{ height: '520px' }}>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="text-center text-gray-400 mt-20">
                <p className="text-6xl mb-4">💬</p>
                <p className="text-lg font-semibold text-gray-700">Start direct chat with Student {rollNo}</p>
                <p className="text-sm text-gray-400 mt-1">Messages sent here will be delivered securely</p>
              </div>
            )}
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                  <p className="text-[10px] opacity-60 mt-1 text-right">
                    {msg.timestamp?.toLocaleTimeString ? msg.timestamp.toLocaleTimeString() : new Date().toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-2xl px-4 py-3">
                  <div className="flex space-x-1 items-center">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t p-4 bg-gray-50/50">
            <div className="flex items-center gap-2">
              <VoiceInput
                onTranscript={handleVoiceTranscript}
                disabled={!isConnected || isLoading}
              />
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={`Type your message to Student ${rollNo}...`}
                className="flex-1 px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                disabled={!isConnected || isLoading}
              />
              <button
                onClick={() => handleSendMessage(inputMessage)}
                disabled={!isConnected || isLoading || !inputMessage.trim()}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition disabled:opacity-50 text-sm"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
