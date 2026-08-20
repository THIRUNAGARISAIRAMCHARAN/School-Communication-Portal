'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useWebSocket } from '../../hooks/useWebSocket';
import { useVoice } from '../../hooks/useVoice';
import VoiceInput from '../../components/Voice/VoiceInput';

export default function ChatPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState('en');
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      router.push('/login');
      return;
    }
    
    setUser(JSON.parse(userData));
  }, [router]);

  // WebSocket
  const { isConnected, sendMessage, messages: wsMessages } = useWebSocket({
    userId: user?.id,
    role: user?.role,
    language: language
  });

  // Voice - handle transcript
  const handleVoiceTranscript = (text) => {
    console.log('🎤 Voice transcript received in chat:', text);
    if (text && text.trim()) {
      setInputMessage(text);
      // Auto-send after a short delay
      setTimeout(() => {
        handleSendMessage(text);
      }, 500);
    }
  };

  const { speak, isSpeaking, startListening, stopListening, isListening } = useVoice({
    language: language,
    onTranscript: handleVoiceTranscript
  });

  // Update messages from WebSocket
  useEffect(() => {
    if (wsMessages.length > 0) {
      const lastMessage = wsMessages[wsMessages.length - 1];
      setMessages(prev => [...prev, {
        id: Date.now(),
        role: lastMessage.role || 'assistant',
        content: lastMessage.message || lastMessage.content,
        timestamp: new Date(),
        isOwn: lastMessage.role === 'user'
      }]);
      scrollToBottom();
      
      // Auto-speak the response if voice is enabled
      if (lastMessage.role === 'assistant' && isVoiceEnabled) {
        speak(lastMessage.message || lastMessage.content);
      }
    }
  }, [wsMessages, isVoiceEnabled, speak]);

  const handleSendMessage = async (message) => {
    if (!message || !message.trim() || !user) return;
    
    console.log('📤 Sending message:', message);
    setIsLoading(true);
    setInputMessage('');
    
    // Add user message immediately
    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: message,
      timestamp: new Date(),
      isOwn: true
    };
    setMessages(prev => [...prev, userMessage]);
    
    // Send to WebSocket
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

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिन्दी' },
    { code: 'ta', name: 'தமிழ்' },
    { code: 'te', name: 'తెలుగు' },
    { code: 'mr', name: 'मराठी' },
    { code: 'bn', name: 'বাংলা' },
    { code: 'gu', name: 'ગુજરાતી' },
    { code: 'pa', name: 'ਪੰਜਾਬੀ' },
    { code: 'kn', name: 'ಕನ್ನಡ' },
    { code: 'ml', name: 'മലയാളം' },
    { code: 'ur', name: 'اردو' }
  ];

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              💬 School Helper
            </h1>
            <p className="text-sm text-gray-500">
              {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
              <span className="ml-2">
                • Ask about attendance, grades, and more
              </span>
            </p>
          </div>
          <div className="flex items-center gap-4">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 text-sm font-medium bg-white"
            >
              {languages.map(lang => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
            <button
              onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
              className={`px-4 py-2 rounded-lg transition text-sm font-medium ${
                isVoiceEnabled 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700'
              }`}
            >
              🔊 {isVoiceEnabled ? 'Voice ON' : 'Voice OFF'}
            </button>
            <button
              onClick={() => router.push(`/dashboard/${user.role}`)}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition text-sm font-medium"
            >
              ← Dashboard
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Chat Area */}
          <div className="lg:col-span-3 bg-white rounded-xl shadow-sm overflow-hidden flex flex-col" style={{ height: '550px' }}>
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="text-center text-gray-400 mt-20">
                  <p className="text-6xl mb-4">👋</p>
                  <p className="text-lg font-semibold text-gray-700">How can I help you today?</p>
                  <p className="text-sm text-gray-500 mt-1">Ask about attendance, grades, or anything school-related</p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    <button onClick={() => handleSendMessage("What is my attendance?")} className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-full text-xs font-medium border border-blue-200 transition">📊 "What is my attendance?"</button>
                    <button onClick={() => handleSendMessage("Show my grades")} className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-full text-xs font-medium border border-blue-200 transition">📝 "Show my grades"</button>
                    <button onClick={() => handleSendMessage("Mark attendance")} className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-full text-xs font-medium border border-blue-200 transition">✅ "Mark attendance"</button>
                  </div>
                </div>
              )}
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.isOwn ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                      msg.isOwn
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
                  language={language}
                  disabled={!isConnected || isLoading}
                />
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me anything..."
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
              <p className="text-xs text-gray-400 mt-2">
                💡 I can help with: Attendance • Grades • Student Info • School Analytics
                {isListening && ' 🎤 Listening...'}
                {isSpeaking && ' 🔊 Speaking...'}
              </p>
            </div>
          </div>

          {/* Avatar Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
              <h3 className="font-semibold text-gray-700 mb-4 text-center">School Helper</h3>
              <div className="aspect-square bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg flex items-center justify-center relative">
                <div className="text-center">
                  <div className="text-6xl mb-2">🧑🏫</div>
                  <p className="text-sm font-medium text-gray-700">How can I help?</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {isSpeaking ? '🔊 Speaking...' : isListening ? '🎤 Listening...' : '💬 Ready'}
                  </p>
                </div>
              </div>
              <div className="mt-4 text-center">
                <p className="text-xs text-gray-400">
                  {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
                </p>
                <p className="text-xs text-gray-500 mt-1 font-medium">
                  {user?.role === 'student' && '🎓 Student Helper'}
                  {user?.role === 'teacher' && '👨🏫 Teacher Helper'}
                  {user?.role === 'admin' && '🛡️ Admin Helper'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
