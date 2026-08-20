import config from '../config/index.js';

/* ──────────────────────────────────────
   Avatar Service
   Provides avatar metadata & animation triggers.
   Actual 3D rendering is client-side (Three.js).
   ────────────────────────────────────── */

const AVATAR_STATES = {
  idle:     { animation: 'idle',     mouth: 'closed', expression: 'neutral'  },
  thinking: { animation: 'thinking', mouth: 'closed', expression: 'curious'  },
  talking:  { animation: 'talking',  mouth: 'open',   expression: 'friendly' },
  smiling:  { animation: 'smiling',  mouth: 'closed', expression: 'happy'    },
  nodding:  { animation: 'nodding',  mouth: 'closed', expression: 'agreeing' },
  waving:   { animation: 'waving',   mouth: 'closed', expression: 'friendly' },
};

const ROLE_AVATARS = {
  student:   { model: '/avatars/student_helper.glb',   name: 'Buddy',   color: '#6366f1' },
  parent:    { model: '/avatars/parent_advisor.glb',    name: 'Maya',    color: '#8b5cf6' },
  teacher:   { model: '/avatars/teacher_assistant.glb', name: 'Aria',    color: '#06b6d4' },
  principal: { model: '/avatars/principal_advisor.glb', name: 'Sage',    color: '#f59e0b' },
};

/**
 * Get avatar config for a role
 */
export function getAvatarConfig(role) {
  return ROLE_AVATARS[role] || ROLE_AVATARS.student;
}

/**
 * Determine avatar state based on context
 */
export function getAvatarState(context = {}) {
  const { isTyping, isProcessing, sentiment, isGreeting } = context;

  if (isGreeting)   return AVATAR_STATES.waving;
  if (isProcessing) return AVATAR_STATES.thinking;
  if (isTyping)     return AVATAR_STATES.talking;

  switch (sentiment) {
    case 'positive': return AVATAR_STATES.smiling;
    case 'agreement': return AVATAR_STATES.nodding;
    default: return AVATAR_STATES.idle;
  }
}

/**
 * Analyse message sentiment (basic heuristic)
 */
export function analyseSentiment(message) {
  const lower = message.toLowerCase();
  const positiveWords = ['thank', 'great', 'awesome', 'good', 'nice', 'happy', 'excellent', 'wonderful'];
  const negativeWords = ['bad', 'sad', 'angry', 'upset', 'terrible', 'horrible', 'worried', 'concern'];

  const posCount = positiveWords.filter((w) => lower.includes(w)).length;
  const negCount = negativeWords.filter((w) => lower.includes(w)).length;

  if (posCount > negCount) return 'positive';
  if (negCount > posCount) return 'negative';
  return 'neutral';
}

/**
 * Generate TTS metadata (client uses Web Speech API or ElevenLabs)
 */
export function getTTSConfig(role) {
  const voiceMap = {
    student:   { voice: 'en-IN-Neural2-A', pitch: 1.1, rate: 1.0 },
    parent:    { voice: 'en-IN-Neural2-D', pitch: 1.0, rate: 0.95 },
    teacher:   { voice: 'en-IN-Neural2-B', pitch: 1.0, rate: 0.9 },
    principal: { voice: 'en-IN-Neural2-C', pitch: 0.9, rate: 0.85 },
  };
  return voiceMap[role] || voiceMap.student;
}

export default { getAvatarConfig, getAvatarState, analyseSentiment, getTTSConfig };
