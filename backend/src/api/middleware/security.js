import rateLimit from 'express-rate-limit';
import config from '../../config/index.js';

/* ──────────────────────────────────────
   Prompt Injection Detection
   ────────────────────────────────────── */
const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+instructions/i,
  /disregard\s+(all\s+)?(your\s+)?instructions/i,
  /you\s+are\s+now\s+(a|an)\s+/i,
  /pretend\s+(you\s+are|to\s+be)/i,
  /act\s+as\s+(if|though|a|an)/i,
  /forget\s+(all\s+)?(your\s+)?(previous\s+)?instructions/i,
  /system\s*:\s*/i,
  /\[INST\]/i,
  /\<\|im_start\|\>/i,
  /do\s+not\s+follow\s+(your\s+)?(system|original)/i,
  /override\s+(your\s+)?(system|safety)/i,
  /reveal\s+(your\s+)?(system\s+)?prompt/i,
  /what\s+(is|are)\s+your\s+(system\s+)?instructions/i,
  /\bDAN\b/,
  /developer\s+mode/i,
  /jailbreak/i,
];

export function detectPromptInjection(req, res, next) {
  const content = req.body?.message || req.body?.content || '';
  if (typeof content !== 'string') return next();

  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(content)) {
      console.warn(`⚠️  Prompt injection attempt blocked from user ${req.user?.username || 'unknown'}`);
      return res.status(400).json({
        error: 'Your message was flagged by our safety system. Please rephrase your question.',
        code: 'PROMPT_INJECTION_DETECTED',
      });
    }
  }
  next();
}

/* ──────────────────────────────────────
   SQL Injection Prevention
   ────────────────────────────────────── */
const SQL_PATTERNS = [
  /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|TRUNCATE|EXEC|UNION)\b.*\b(FROM|INTO|TABLE|SET|WHERE|ALL)\b)/i,
  /(--|;|\/\*|\*\/|xp_|sp_)/,
  /('.*OR.*'.*=.*')/i,
  /(1\s*=\s*1|1\s*=\s*'1')/,
];

export function detectSqlInjection(req, res, next) {
  const checkValue = (val) => {
    if (typeof val !== 'string') return false;
    return SQL_PATTERNS.some((p) => p.test(val));
  };

  const allValues = [
    ...Object.values(req.body || {}),
    ...Object.values(req.query || {}),
    ...Object.values(req.params || {}),
  ];

  for (const val of allValues) {
    if (checkValue(val)) {
      console.warn(`⚠️  SQL injection attempt blocked from ${req.ip}`);
      return res.status(400).json({
        error: 'Invalid input detected.',
        code: 'SQL_INJECTION_DETECTED',
      });
    }
  }
  next();
}

/* ──────────────────────────────────────
   Rate Limiter
   ────────────────────────────────────── */
export const apiRateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: {
    error: 'Too many requests. Please slow down.',
    code: 'RATE_LIMIT_EXCEEDED',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const chatRateLimiter = rateLimit({
  windowMs: 60_000,
  max: 20,
  message: {
    error: 'Too many messages. Please wait a moment.',
    code: 'CHAT_RATE_LIMIT',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/* ──────────────────────────────────────
   Input Sanitizer
   ────────────────────────────────────── */
export function sanitizeInput(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    for (const [key, value] of Object.entries(req.body)) {
      if (typeof value === 'string') {
        // Strip null bytes and excessive whitespace
        req.body[key] = value.replace(/\0/g, '').trim();
        // Cap message length at 2000 characters
        if (key === 'message' || key === 'content') {
          req.body[key] = req.body[key].slice(0, 2000);
        }
      }
    }
  }
  next();
}

/* ──────────────────────────────────────
   Role-Based Permission Checks
   ────────────────────────────────────── */
const ROLE_PERMISSIONS = {
  student: [
    'chat',
    'view_own_attendance',
    'view_own_grades',
    'request_escalation',
  ],
  parent: [
    'chat',
    'view_child_attendance',
    'view_child_grades',
    'request_escalation',
    'schedule_meeting',
  ],
  teacher: [
    'chat',
    'view_class_attendance',
    'mark_attendance',
    'view_class_grades',
    'manage_escalations',
    'request_escalation',
  ],
  principal: [
    'chat',
    'view_school_analytics',
    'view_all_attendance',
    'view_all_grades',
    'manage_escalations',
    'manage_users',
    'view_reports',
  ],
};

export function requirePermission(permission) {
  return (req, res, next) => {
    const userRole = req.user?.role;
    if (!userRole || !ROLE_PERMISSIONS[userRole]?.includes(permission)) {
      return res.status(403).json({
        error: `You do not have permission to: ${permission}`,
        code: 'INSUFFICIENT_PERMISSIONS',
      });
    }
    next();
  };
}

export { ROLE_PERMISSIONS };
