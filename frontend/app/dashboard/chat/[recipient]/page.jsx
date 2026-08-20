'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import io from 'socket.io-client';
import VoiceInput from '../../../components/Voice/VoiceInput';

export default function ChatPage() {
  const router = useRouter();
  const params = useParams();
  const recipient = params.recipient || 'admin';
  const [recipientId, setRecipientId] = useState('');
  
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [recipientName, setRecipientName] = useState('');
  const [recipientRole, setRecipientRole] = useState('');
  const [isRecipientOnline, setIsRecipientOnline] = useState(false);
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      router.push('/login');
      return;
    }
    
    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    
    setupRecipient(parsedUser, recipient);
    
    connectSocket(parsedUser);
    
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [router, recipient]);

  const setupRecipient = (user, recipientType) => {
    const recipientMap = {
      'admin': { id: 'user_admin', name: 'School Admin', role: 'admin' },
      'principal': { id: 'user_principal', name: 'Principal', role: 'principal' },
      'students': { id: 'user_CT01', name: 'Student (CT01)', role: 'student' },
      'teachers': { id: 'user_teacher_math', name: 'Ms. Priya Nair', role: 'teacher' }
    };
    
    if (recipientType.startsWith('student/')) {
      const rollNo = recipientType.split('/')[1];
      const studentData = getStudentByRollNo(rollNo);
      if (studentData) {
        setRecipientId(studentData.userId);
        setRecipientName(studentData.name);
        setRecipientRole('student');
        return;
      } else {
        setRecipientId(`user_${rollNo.toUpperCase()}`);
        setRecipientName(`Student (${rollNo.toUpperCase()})`);
        setRecipientRole('student');
        return;
      }
    }
    
    if (recipientType.startsWith('teacher/')) {
      const teacherData = getTeacherById(recipientType.split('/')[1]);
      if (teacherData) {
        setRecipientId(teacherData.userId);
        setRecipientName(teacherData.name);
        setRecipientRole('teacher');
        return;
      }
    }
    
    const recipientInfo = recipientMap[recipientType];
    if (recipientInfo) {
      setRecipientId(recipientInfo.id);
      setRecipientName(recipientInfo.name);
      setRecipientRole(recipientInfo.role);
    } else {
      setRecipientId('user_admin');
      setRecipientName('School Admin');
      setRecipientRole('admin');
    }
  };

  const getStudentByRollNo = (rollNo) => {
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    return students.find(s => s.rollNumber === rollNo || s.roll_number === rollNo);
  };

  const getTeacherById = (teacherId) => {
    const teachers = {
      'user_teacher_math': { userId: 'user_teacher_math', name: 'Ms. Priya Nair', role: 'teacher' },
      'user_teacher_science': { userId: 'user_teacher_science', name: 'Mr. Rajesh Kumar', role: 'teacher' },
      'user_teacher_english': { userId: 'user_teacher_english', name: 'Ms. Sarah Joseph', role: 'teacher' }
    };
    return teachers[teacherId];
  };

  const connectSocket = (user) => {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:5001';
    socketRef.current = io(wsUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true
    });

    socketRef.current.on('connect', () => {
      console.log('🔌 WebSocket connected');
      setIsConnected(true);
      
      socketRef.current.emit('register', {
        userId: user.id,
        role: user.role,
        name: user.name
      });
    });

    socketRef.current.on('registered', (data) => {
      console.log('✅ Registered:', data);
    });

    socketRef.current.on('disconnect', () => {
      console.log('🔌 WebSocket disconnected');
      setIsConnected(false);
    });

    socketRef.current.on('new-message', (message) => {
      console.log('📨 New message:', message);
      setMessages(prev => [...prev, {
        id: message.id,
        senderId: message.senderId,
        senderName: message.senderName,
        content: message.message,
        timestamp: new Date(message.timestamp),
        isOwn: message.senderId === user.id
      }]);
      scrollToBottom();
    });

    socketRef.current.on('message-sent', (data) => {
      if (data.success) {
        setIsLoading(false);
        setInputMessage('');
      }
    });

    socketRef.current.on('message-error', (data) => {
      console.error('Message error:', data);
      setIsLoading(false);
      alert(data.message || 'Failed to send message');
    });

    socketRef.current.on('online-users', (users) => {
      setOnlineUsers(users);
      const recipientOnline = users.some(u => u.userId === recipientId);
      setIsRecipientOnline(recipientOnline);
    });

    socketRef.current.on('user-online', (userData) => {
      setOnlineUsers(prev => {
        const exists = prev.some(u => u.userId === userData.userId);
        if (!exists) {
          return [...prev, userData];
        }
        return prev;
      });
      if (userData.userId === recipientId) {
        setIsRecipientOnline(true);
      }
    });

    socketRef.current.on('user-offline', (userData) => {
      setOnlineUsers(prev => prev.filter(u => u.userId !== userData.userId));
      if (userData.userId === recipientId) {
        setIsRecipientOnline(false);
      }
    });

    setTimeout(() => {
      if (socketRef.current && recipientId) {
        socketRef.current.emit('get-conversation', {
          userId: user.id,
          otherUserId: recipientId
        });
      }
    }, 500);

    socketRef.current.emit('get-online-users');
  };

  useEffect(() => {
    if (socketRef.current) {
      socketRef.current.on('conversation-history', (data) => {
        if (!data?.messages) return;
        const formattedMessages = data.messages.map(msg => ({
          id: msg.id,
          senderId: msg.sender_id,
          senderName: msg.sender_id === user?.id ? user?.name : recipientName,
          content: msg.message,
          timestamp: new Date(msg.timestamp),
          isOwn: msg.sender_id === user?.id
        }));
        setMessages(formattedMessages);
        scrollToBottom();
      });
    }
  }, [user, recipientName]);

  const handleSendMessage = async (message) => {
    if (!message || !message.trim() || !user || !recipientId) return;
    
    setIsLoading(true);
    
    socketRef.current.emit('direct-message', {
      senderId: user.id,
      senderName: user.name,
      senderRole: user.role,
      recipientId: recipientId,
      recipientRole: recipientRole,
      message: message.trim()
    });
    
    setMessages(prev => [...prev, {
      id: Date.now(),
      senderId: user.id,
      senderName: user.name,
      content: message.trim(),
      timestamp: new Date(),
      isOwn: true,
      pending: false
    }]);
    setInputMessage('');
    scrollToBottom();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(inputMessage);
    }
  };

  const handleVoiceTranscript = (text) => {
    if (text && text.trim()) {
      setInputMessage(text);
      setTimeout(() => {
        handleSendMessage(text);
      }, 500);
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const getBackLink = () => {
    const roleLinks = {
      'student': '/dashboard/student',
      'teacher': '/dashboard/teacher',
      'admin': '/dashboard/admin'
    };
    return roleLinks[user?.role] || '/dashboard';
  };

  const getRecipientIcon = () => {
    const icons = {
      'admin': '🛡️',
      'principal': '👔',
      'student': '🎓',
      'teacher': '👨🏫'
    };
    return icons[recipientRole] || '💬';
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
              <span>{getRecipientIcon()}</span>
              <span>Chat with {recipientName}</span>
            </h1>
            <p className="text-sm">
              {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
              {isRecipientOnline && (
                <span className="ml-2 text-green-600 font-medium">• {recipientName} is online</span>
              )}
              {!isRecipientOnline && (
                <span className="ml-2 text-gray-400">• {recipientName} is offline</span>
              )}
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
                <p className="text-lg font-semibold text-gray-700">Start a direct conversation with {recipientName}</p>
                <p className="text-sm text-gray-400 mt-1">Direct messages delivered in real-time</p>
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
                  <p className="text-[11px] opacity-75 font-medium mb-1">
                    {!msg.isOwn && (msg.senderName || recipientName)}
                  </p>
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                  <p className="text-[10px] opacity-60 mt-1 text-right">
                    {msg.timestamp?.toLocaleTimeString ? msg.timestamp.toLocaleTimeString() : new Date().toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t p-4 bg-gray-50/50">
            <div className="flex items-center gap-2">
              <VoiceInput
                onTranscript={handleVoiceTranscript}
                disabled={!isConnected}
              />
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={`Type your message to ${recipientName}...`}
                className="flex-1 px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                disabled={!isConnected}
              />
              <button
                onClick={() => handleSendMessage(inputMessage)}
                disabled={!isConnected || !inputMessage.trim()}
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
