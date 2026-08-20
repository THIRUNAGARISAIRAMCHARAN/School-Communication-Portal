'use client';

import { useState, useEffect, useCallback } from 'react';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import LanguageSelector from '../common/LanguageSelector';
import EscalationButton from '../common/EscalationButton';
import useWebSocket from '../../hooks/useWebSocket';
import { useVoice } from '../../hooks/useVoice';
import useAvatar from '../../hooks/useAvatar';
import { VoiceInput } from '../Voice/VoiceInput';

export default function ChatInterface({ user, token, onLogout }) {
  const [messages, setMessages] = useState([]);
  const [language, setLanguage] = useState('en');
  const [isProcessing, setIsProcessing] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const {
    isConnected,
    sessionId,
    isTyping,
    agentConfig,
    sendMessage,
    sendEscalation,
    startSession,
    on,
    off,
  } = useWebSocket(token);

  const { avatarName, colors } = useAvatar(user?.role);
  const { speak, stopSpeaking } = useVoice({ language });

  // Voice transcript callback
  const handleVoiceTranscript = useCallback((text) => {
    if (text && text.trim()) {
      addUserMessage(text);
      sendMessage(text, language);
      setIsProcessing(true);
      stopSpeaking();
    }
  }, [language, sendMessage, stopSpeaking]);

  // Start session on connect
  useEffect(() => {
    if (isConnected && !sessionId) {
      startSession(language);
    }
  }, [isConnected, sessionId, startSession, language]);

  // Listen for responses & handle auto voice response
  useEffect(() => {
    on('chat-response', (data) => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'assistant',
          content: data.message,
          timestamp: data.timestamp || new Date().toISOString(),
          metadata: data.metadata,
        },
      ]);
      setIsProcessing(false);

      // Auto-speak response if voice enabled & message exists
      if (voiceEnabled && data.message) {
        speak(data.message);
      }
    });

    on('chat-error', (data) => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'assistant',
          content: data.error || 'Sorry, something went wrong. Please try again.',
          timestamp: new Date().toISOString(),
        },
      ]);
      setIsProcessing(false);
    });

    on('escalation-created', (data) => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'assistant',
          content: `🔔 ${data.message}\n\nEstimated response: ${data.estimatedResponseTime}`,
          timestamp: new Date().toISOString(),
        },
      ]);
    });

    return () => {
      off('chat-response');
      off('chat-error');
      off('escalation-created');
    };
  }, [on, off, speak, voiceEnabled]);

  // Add user message to local state
  const addUserMessage = (text) => {
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        role: 'user',
        content: text,
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  // Send message handler
  const handleSend = (text) => {
    addUserMessage(text);
    sendMessage(text, language);
    setIsProcessing(true);
    stopSpeaking();
  };

  // Escalation handler
  const handleEscalation = ({ reason, priority }) => {
    sendEscalation(reason, priority);
  };

  const agentDisplayName = agentConfig?.displayName || avatarName;

  return (
    <div className="flex flex-col h-screen max-h-screen">
      {/* ── Header ── */}
      <header className="flex-shrink-0 flex items-center justify-between px-4 sm:px-6 py-3 border-b border-surface-700/50 glass-card rounded-none">
        <div className="flex items-center gap-3">
          {/* Agent avatar */}
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shadow-lg"
            style={{
              background: `linear-gradient(135deg, ${colors.primary}33, ${colors.secondary}33)`,
              boxShadow: `0 4px 15px ${colors.glow}`,
            }}
          >
            🤖
          </div>
          <div>
            <h1 className="text-sm font-semibold text-surface-100 leading-tight">
              {agentDisplayName}
            </h1>
            <div className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  isConnected ? 'bg-emerald-400' : 'bg-red-400'
                }`}
              />
              <span className="text-[11px] text-surface-400">
                {isConnected ? 'Online' : 'Reconnecting...'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Toggle voice response */}
          <button
            onClick={() => {
              if (voiceEnabled) stopSpeaking();
              setVoiceEnabled(!voiceEnabled);
            }}
            className={`p-2 rounded-lg text-xs transition-colors ${
              voiceEnabled
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                : 'bg-surface-800 text-surface-400 border border-surface-700'
            }`}
            title="Toggle Voice Responses"
          >
            {voiceEnabled ? '🔊 Voice On' : 'Mute Voice'}
          </button>

          <LanguageSelector value={language} onChange={setLanguage} />
          <EscalationButton onEscalate={handleEscalation} disabled={!isConnected} />

          {/* User info / logout */}
          <div className="hidden sm:flex items-center gap-2 ml-2 pl-2 border-l border-surface-700/50">
            <span className={`badge badge-${user?.role}`}>
              {user?.role}
            </span>
            <button
              id="logout-btn"
              onClick={onLogout}
              className="text-surface-400 hover:text-surface-200 transition-colors p-1.5 rounded-lg hover:bg-surface-700/50"
              title="Switch user"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* ── Messages ── */}
      <MessageList
        messages={messages}
        isTyping={isTyping || isProcessing}
        agentName={agentDisplayName}
      />

      {/* ── Input Bar ── */}
      <div className="flex-shrink-0 flex items-center gap-2 p-3 border-t border-surface-700/50">
        <VoiceInput
          onTranscript={handleVoiceTranscript}
          language={language}
          disabled={!isConnected || isProcessing}
        />
        <div className="flex-1">
          <MessageInput
            onSend={handleSend}
            disabled={!isConnected || isProcessing}
          />
        </div>
      </div>
    </div>
  );
}
