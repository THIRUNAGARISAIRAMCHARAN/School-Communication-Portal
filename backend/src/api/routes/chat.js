import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { detectPromptInjection, chatRateLimiter, sanitizeInput } from '../middleware/security.js';
import { processMessage } from '../../services/llmService.js';
import { addMessage, getSessionMessages, createSession, getRecentMessages } from '../../db/database.js';
import { getAvatarState, analyseSentiment } from '../../services/avatarService.js';

// Agent configs
import studentAgent from '../../agents/studentAgent.js';
import parentAgent from '../../agents/parentAgent.js';
import teacherAgent from '../../agents/teacherAgent.js';
import principalAgent from '../../agents/principalAgent.js';

const router = Router();

const AGENT_MAP = {
  student:   studentAgent,
  parent:    parentAgent,
  teacher:   teacherAgent,
  principal: principalAgent,
};

/* ──────────────────────────────────────
   GET /api/chat/test
   Test endpoint for Chat API
   ────────────────────────────────────── */
router.get('/test', (_req, res) => {
  res.json({
    status: 'ok',
    message: 'Chat API is working',
    timestamp: new Date().toISOString()
  });
});

/* ──────────────────────────────────────
   POST /api/chat/message
   Process a chat message
   ────────────────────────────────────── */
router.post(
  '/message',
  authenticateToken,
  chatRateLimiter,
  sanitizeInput,
  detectPromptInjection,
  async (req, res) => {
    try {
      const { message, sessionId, language = 'en' } = req.body;
      const user = req.user;

      if (!message || !message.trim()) {
        return res.status(400).json({ error: 'Message cannot be empty.' });
      }

      try {
        // Get or create session
        let activeSessionId = sessionId;
        if (!activeSessionId) {
          const session = await createSession(user.id, language);
          activeSessionId = session.id;
        }

        // Save user message
        await addMessage(activeSessionId, user.id, 'user', message, language);

        // Get agent config for user's role
        const agent = AGENT_MAP[user.role];
        if (!agent) {
          return res.status(400).json({ error: 'Invalid user role.' });
        }

        // Process through LLM
        const response = await processMessage({
          message,
          sessionId: activeSessionId,
          userId: user.id,
          role: user.role,
          agentConfig: agent.getConfig(),
          language,
          userContext: user,
        });

        // Save assistant response
        await addMessage(activeSessionId, user.id, 'assistant', response.content, language, response.metadata);

        // Get avatar state
        const sentiment = analyseSentiment(message);
        const avatarState = getAvatarState({ sentiment });

        return res.json({
          success: true,
          data: {
            message: response.content,
            sessionId: activeSessionId,
            metadata: response.metadata,
            avatar: avatarState,
          },
        });
      } catch (dbError) {
        console.error('Database operation failed during chat processing:', dbError);
        return res.status(500).json({ error: 'Failed to process message due to a database error.' });
      }
    } catch (err) {
      console.error('Chat error:', err);
      res.status(500).json({ error: 'Failed to process message. Please try again.' });
    }
  }
);

/* ──────────────────────────────────────
   GET /api/chat/history/:sessionId
   Get chat history for a session
   ────────────────────────────────────── */
router.get('/history/:sessionId', authenticateToken, async (req, res) => {
  try {
    const messages = await getSessionMessages(req.params.sessionId);
    res.json({
      success: true,
      data: { messages },
    });
  } catch (err) {
    console.error('History error:', err);
    res.status(500).json({ error: 'Failed to fetch history.' });
  }
});

/* ──────────────────────────────────────
   GET /api/chat/languages
   List supported languages
   ────────────────────────────────────── */
router.get('/languages', (_req, res) => {
  const languages = [
    { code: 'en', name: 'English',   nativeName: 'English'  },
    { code: 'hi', name: 'Hindi',     nativeName: 'हिन्दी'    },
    { code: 'ta', name: 'Tamil',     nativeName: 'தமிழ்'     },
    { code: 'te', name: 'Telugu',    nativeName: 'తెలుగు'    },
    { code: 'kn', name: 'Kannada',   nativeName: 'ಕನ್ನಡ'     },
    { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം'   },
    { code: 'mr', name: 'Marathi',   nativeName: 'मराठी'     },
    { code: 'bn', name: 'Bengali',   nativeName: 'বাংলা'     },
    { code: 'gu', name: 'Gujarati',  nativeName: 'ગુજરાતી'   },
    { code: 'pa', name: 'Punjabi',   nativeName: 'ਪੰਜਾਬੀ'    },
    { code: 'ur', name: 'Urdu',      nativeName: 'اردو'      },
  ];
  res.json({ success: true, data: { languages } });
});

export default router;
