'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

// Language codes for speech recognition and synthesis
const LANGUAGE_CODES = {
  en: 'en-US',
  hi: 'hi-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  mr: 'mr-IN',
  bn: 'bn-IN',
  gu: 'gu-IN',
  pa: 'pa-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  ur: 'ur-PK'
};

export function useVoice({ language = 'en', onTranscript, onSpeakingStart, onSpeakingEnd }) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [error, setError] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  
  const recognitionRef = useRef(null);
  const synthRef = useRef(null);
  const utteranceRef = useRef(null);
  const isMounted = useRef(true);
  const restartTimeoutRef = useRef(null);

  // Check if browser supports speech
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const isSpeechSupported = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
    const isSynthesisSupported = 'speechSynthesis' in window;
    
    console.log('🎤 Voice support check:', {
      speechRecognition: isSpeechSupported,
      speechSynthesis: isSynthesisSupported
    });
    
    if (!isSpeechSupported) {
      setIsSupported(false);
      setError('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
      console.warn('⚠️ Speech recognition not supported');
    }
    
    if (!isSynthesisSupported) {
      console.warn('⚠️ Speech synthesis not supported');
    }
    
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current);
      }
    };
  }, []);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window === 'undefined' || !isSupported) return;
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error('❌ SpeechRecognition not available');
      return;
    }
    
    try {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
      
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.maxAlternatives = 1;
      recognitionRef.current.lang = LANGUAGE_CODES[language] || 'en-US';

      console.log('✅ Speech recognition initialized with language:', recognitionRef.current.lang);

      recognitionRef.current.onstart = () => {
        console.log('🎤 Speech recognition STARTED');
        if (isMounted.current) {
          setIsListening(true);
          setError(null);
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error('🎤 Speech recognition ERROR:', event.error, event.message);
        
        let errorMessage = 'Voice recognition error. ';
        switch (event.error) {
          case 'not-allowed':
            errorMessage = 'Microphone access denied. Please allow microphone access in your browser settings.';
            break;
          case 'no-speech':
            errorMessage = 'No speech detected. Please try again.';
            break;
          case 'audio-capture':
            errorMessage = 'No microphone found. Please connect a microphone.';
            break;
          case 'network':
            errorMessage = 'Network error. Please check your connection.';
            break;
          case 'aborted':
            return;
          case 'language-not-supported':
            errorMessage = `Language ${language} is not supported for speech recognition. Try English.`;
            break;
          default:
            errorMessage += event.error;
        }
        
        if (isMounted.current) {
          setError(errorMessage);
          setIsListening(false);
        }
      };

      recognitionRef.current.onend = () => {
        console.log('🎤 Speech recognition ENDED');
        if (isMounted.current) {
          setIsListening(false);
        }
      };

      recognitionRef.current.onresult = (event) => {
        console.log('🎤 Speech recognition RESULT:', event.results.length, 'results');
        
        let finalTranscript = '';
        let interim = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptText = event.results[i][0].transcript;
          console.log(`  Result ${i}: "${transcriptText}" (${event.results[i].isFinal ? 'final' : 'interim'})`);
          
          if (event.results[i].isFinal) {
            finalTranscript += transcriptText;
          } else {
            interim += transcriptText;
          }
        }
        
        if (isMounted.current) {
          if (finalTranscript) {
            setTranscript(finalTranscript);
            setInterimTranscript('');
            console.log('✅ Final transcript:', finalTranscript);
            if (onTranscript) {
              onTranscript(finalTranscript);
            }
          } else if (interim) {
            setInterimTranscript(interim);
            console.log('🔄 Interim transcript:', interim);
          }
        }
      };

      console.log('✅ Speech recognition fully initialized');
    } catch (err) {
      console.error('❌ Error initializing speech recognition:', err);
      setError('Failed to initialize voice recognition: ' + err.message);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          // Ignore
        }
      }
    };
  }, [language, isSupported, onTranscript]);

  // Start Listening
  const startListening = useCallback(() => {
    console.log('🎤 Attempting to start listening...');
    
    if (!isSupported) {
      setError('Voice recognition is not supported in this browser');
      console.error('❌ Voice not supported');
      return false;
    }

    if (!recognitionRef.current) {
      setError('Voice recognition not initialized');
      console.error('❌ Recognition not initialized');
      return false;
    }

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        console.log('🎤 Requesting microphone permission...');
        navigator.mediaDevices.getUserMedia({ audio: true })
          .then(() => {
            console.log('✅ Microphone permission granted');
            recognitionRef.current.lang = LANGUAGE_CODES[language] || 'en-US';
            recognitionRef.current.start();
          })
          .catch((err) => {
            console.error('❌ Microphone permission denied:', err);
            setError('Please allow microphone access in your browser settings');
            setIsListening(false);
          });
      } else {
        recognitionRef.current.lang = LANGUAGE_CODES[language] || 'en-US';
        recognitionRef.current.start();
      }
      return true;
    } catch (err) {
      console.error('❌ Error starting recognition:', err);
      setError('Failed to start voice recognition: ' + err.message);
      setIsListening(false);
      return false;
    }
  }, [language, isSupported]);

  // Stop Listening
  const stopListening = useCallback(() => {
    console.log('🎤 Stopping listening...');
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.log('Note: Recognition already stopped or not active');
      }
    }
    if (isMounted.current) {
      setIsListening(false);
    }
  }, []);

  // Speak Text
  const speak = useCallback((text, callback) => {
    console.log('🔊 Speaking:', text);
    
    if (typeof window === 'undefined') return;
    
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported');
      if (callback) callback();
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = LANGUAGE_CODES[language] || 'en-US';
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(v => v.lang.startsWith(LANGUAGE_CODES[language].split('-')[0]));
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onstart = () => {
        console.log('🔊 Speaking started');
        if (isMounted.current) {
          setIsSpeaking(true);
          if (onSpeakingStart) onSpeakingStart();
        }
      };

      utterance.onend = () => {
        console.log('🔊 Speaking ended');
        if (isMounted.current) {
          setIsSpeaking(false);
          if (callback) callback();
          if (onSpeakingEnd) onSpeakingEnd();
        }
      };

      utterance.onerror = (event) => {
        console.error('🔊 Speech synthesis error:', event);
        if (isMounted.current) {
          setIsSpeaking(false);
          if (callback) callback();
          if (onSpeakingEnd) onSpeakingEnd();
        }
      };

      utteranceRef.current = utterance;
      synthRef.current = window.speechSynthesis;
      synthRef.current.speak(utterance);
    } catch (err) {
      console.error('❌ Error speaking:', err);
      if (callback) callback();
    }
  }, [language, onSpeakingStart, onSpeakingEnd]);

  // Stop Speaking
  const stopSpeaking = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (isMounted.current) {
      setIsSpeaking(false);
    }
  }, []);

  const getVoices = useCallback(() => {
    if (typeof window === 'undefined') return [];
    return window.speechSynthesis?.getVoices() || [];
  }, []);

  return {
    isListening,
    isSpeaking,
    isSupported,
    error,
    transcript,
    interimTranscript,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    getVoices,
    setTranscript
  };
}
