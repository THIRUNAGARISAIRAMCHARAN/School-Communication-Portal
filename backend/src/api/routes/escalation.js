import { Router } from 'express';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { escalateToHuman, resolveEscalation, listPendingEscalations } from '../../tools/escalation.js';
import { getEscalationsByUser, createSession } from '../../db/database.js';

const router = Router();

/* ──────────────────────────────────────
   POST /api/escalation/create
   Create a new escalation
   ────────────────────────────────────── */
router.post('/create', authenticateToken, async (req, res) => {
  try {
    const { reason, priority = 'normal', sessionId } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({ error: 'Escalation reason is required.' });
    }

    // Use existing session or create one
    let activeSessionId = sessionId;
    if (!activeSessionId) {
      const session = await createSession(req.user.id);
      activeSessionId = session.id;
    }

    const result = await escalateToHuman(activeSessionId, req.user.id, reason, priority);

    res.json({
      success: true,
      data: result.data,
    });
  } catch (err) {
    console.error('Escalation creation error:', err);
    res.status(500).json({ error: 'Failed to create escalation.' });
  }
});

/* ──────────────────────────────────────
   GET /api/escalation/my
   Get current user's escalations
   ────────────────────────────────────── */
router.get('/my', authenticateToken, async (req, res) => {
  try {
    const escalations = await getEscalationsByUser(req.user.id);
    res.json({
      success: true,
      data: { escalations },
    });
  } catch (err) {
    console.error('Fetch escalations error:', err);
    res.status(500).json({ error: 'Failed to fetch escalations.' });
  }
});

/* ──────────────────────────────────────
   GET /api/escalation/pending
   Get all pending escalations (teacher/principal only)
   ────────────────────────────────────── */
router.get(
  '/pending',
  authenticateToken,
  requireRole('teacher', 'principal'),
  async (_req, res) => {
    try {
      const result = await listPendingEscalations();
      res.json({
        success: true,
        data: result.data,
      });
    } catch (err) {
      console.error('Pending escalations error:', err);
      res.status(500).json({ error: 'Failed to fetch pending escalations.' });
    }
  }
);

/* ──────────────────────────────────────
   PUT /api/escalation/:id/resolve
   Resolve an escalation (teacher/principal only)
   ────────────────────────────────────── */
router.put(
  '/:id/resolve',
  authenticateToken,
  requireRole('teacher', 'principal'),
  async (req, res) => {
    try {
      const { notes = '' } = req.body;
      const result = await resolveEscalation(req.params.id, notes);

      if (!result.success) {
        return res.status(404).json({ error: result.error });
      }

      res.json({
        success: true,
        data: result.data,
      });
    } catch (err) {
      console.error('Resolve escalation error:', err);
      res.status(500).json({ error: 'Failed to resolve escalation.' });
    }
  }
);

export default router;
