'use client';

import { useState, useEffect, useRef } from 'react';
import { useVoice } from '../../hooks/useVoice';

export default function VoiceInput({ onTranscript, language = 'en', disabled = false }) {
  const [isPressed, setIsPressed] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [micError, setMicError] = useState(null);
  const timeoutRef = useRef(null);
  const buttonRef = useRef(null);
  
  const { 
    isListening, 
    isSpeaking, 
    error, 
    startListening, 
    stopListening, 
    transcript,
    interimTranscript 
  } = useVoice({
    language,
    onTranscript: (text) => {
      console.log('🎤 Voice transcript received:', text);
      if (onTranscript) onTranscript(text);
    }
  });

  // Check browser support
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const supported = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
      setIsSupported(supported);
      console.log('🎤 Voice support:', supported ? '✅ Supported' : '❌ Not supported');
      
      if (!supported) {
        setMicError('Voice not supported in this browser');
      }
    }
  }, []);

  // Show tooltip briefly
  useEffect(() => {
    const msg = error || micError;
    if (msg) {
      setShowTooltip(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setShowTooltip(false), 5000);
    }
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [error, micError]);

  const handleMouseDown = (e) => {
    e.preventDefault();
    if (disabled || !isSupported) {
      console.log('🎤 Voice disabled or not supported');
      return;
    }
    
    console.log('🎤 Mouse down on mic button');
    setIsPressed(true);
    setMicError(null);
    const started = startListening();
    if (!started) {
      setIsPressed(false);
      setMicError('Failed to start listening');
    }
  };

  const handleMouseUp = (e) => {
    e.preventDefault();
    console.log('🎤 Mouse up on mic button');
    setIsPressed(false);
    stopListening();
  };

  const handleMouseLeave = (e) => {
    if (isPressed) {
      console.log('🎤 Mouse left button while pressed');
      setIsPressed(false);
      stopListening();
    }
  };

  const handleTouchStart = (e) => {
    e.preventDefault();
    if (disabled || !isSupported) return;
    
    console.log('🎤 Touch start on mic button');
    setIsPressed(true);
    setMicError(null);
    startListening();
  };

  const handleTouchEnd = (e) => {
    e.preventDefault();
    console.log('🎤 Touch end on mic button');
    setIsPressed(false);
    stopListening();
  };

  const getStatusText = () => {
    if (isListening || isPressed) return '🔴 Listening...';
    if (isSpeaking) return '🔊 Speaking...';
    if (error || micError) return '⚠️ Error';
    return '🎤 Click & speak';
  };

  const getButtonColor = () => {
    if (isListening || isPressed) return 'bg-red-500 ring-4 ring-red-300 scale-110';
    if (isSpeaking) return 'bg-green-500';
    if (error || micError) return 'bg-yellow-500';
    return 'bg-blue-500 hover:bg-blue-600 hover:scale-105';
  };

  if (!isSupported) {
    return (
      <div className="relative inline-flex items-center">
        <button
          disabled
          className="p-3 rounded-full bg-gray-300 text-gray-500 cursor-not-allowed"
          title="Voice not supported in this browser"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        </button>
        <span className="absolute -bottom-8 text-xs text-gray-400 whitespace-nowrap">
          Voice not supported
        </span>
      </div>
    );
  }

  return (
    <div className="relative inline-flex items-center">
      <button
        ref={buttonRef}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        disabled={disabled || isSpeaking}
        className={`
          relative p-3 rounded-full transition-all duration-200 ease-in-out
          ${getButtonColor()}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          text-white shadow-md
          focus:outline-none focus:ring-2 focus:ring-blue-400
        `}
        aria-label="Voice input"
        title={getStatusText()}
      >
        {isListening || isPressed ? (
          <svg className="w-6 h-6 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        ) : isSpeaking ? (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15.536a5 5 0 001.414 1.414m2.828-9.9a9 9 0 00-2.828 2.828" />
          </svg>
        ) : (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        )}
        
        {/* Recording indicator dots */}
        {(isListening || isPressed) && (
          <div className="absolute -bottom-1 -right-1">
            <span className="flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
          </div>
        )}
      </button>

      {/* Status text below button */}
      <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-[10px] text-gray-400 whitespace-nowrap">
        {getStatusText()}
      </div>

      {/* Interim transcript tooltip */}
      {(isListening || isPressed) && interimTranscript && (
        <div className="absolute -bottom-14 left-1/2 transform -translate-x-1/2 text-xs bg-gray-900 text-white px-4 py-1.5 rounded-full shadow-lg whitespace-nowrap max-w-xs truncate z-50">
          {interimTranscript}
          <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 rotate-45 w-2 h-2 bg-gray-900"></div>
        </div>
      )}

      {/* Error tooltip */}
      {showTooltip && (error || micError) && (
        <div className="absolute -top-14 left-1/2 transform -translate-x-1/2 bg-red-100 text-red-700 text-xs px-4 py-2 rounded-lg shadow-lg border border-red-200 max-w-xs text-center z-50">
          ⚠️ {error || micError}
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 rotate-45 w-2 h-2 bg-red-100 border-r border-b border-red-200"></div>
        </div>
      )}
    </div>
  );
}
