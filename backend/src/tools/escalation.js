import { createEscalation, updateEscalationStatus, getPendingEscalations, getEscalationsByUser } from '../db/database.js';

/* ──────────────────────────────────────
   Escalation Service
   ────────────────────────────────────── */

/**
 * Create an escalation request and mock-notify staff
 */
export async function escalateToHuman(sessionId, userId, reason, priority = 'normal') {
  // Create DB record
  const escalation = await createEscalation(sessionId, userId, reason, priority);

  // Mock notification — in production this would send SMS/email/push
  console.log(`🔔 ESCALATION CREATED`);
  console.log(`   ID:       ${escalation.id}`);
  console.log(`   Reason:   ${reason}`);
  console.log(`   Priority: ${priority}`);
  console.log(`   Status:   pending`);

  // Simulate async notification
  mockNotifyStaff(escalation);

  return {
    success: true,
    data: {
      escalationId: escalation.id,
      status: 'pending',
      message: `Your concern has been escalated to a human representative. Escalation ID: ${escalation.id.slice(0, 8)}. A teacher or administrator will follow up shortly.`,
      estimatedResponseTime: priority === 'urgent' ? '15 minutes' : '1-2 hours',
    },
  };
}

/**
 * Mock notification to staff
 */
function mockNotifyStaff(escalation) {
  setTimeout(async () => {
    console.log(`📧 Mock notification sent to staff for escalation ${escalation.id.slice(0, 8)}`);
    // Auto-confirm after a delay to simulate staff acknowledgment
    try {
      await updateEscalationStatus(escalation.id, 'confirmed', 'Auto-confirmed by system (mock)');
    } catch (err) {
      console.error('Failed to auto-confirm escalation:', err);
    }
  }, 5000);
}

/**
 * Get escalation status
 */
export async function getEscalationStatus(escalationId) {
  const escalation = await getEscalationsByUser(escalationId);
  if (!escalation) {
    return { success: false, error: 'Escalation not found.' };
  }
  return { success: true, data: escalation };
}

/**
 * Resolve an escalation
 */
export async function resolveEscalation(escalationId, notes = '') {
  const updated = await updateEscalationStatus(escalationId, 'completed', notes);
  if (!updated) {
    return { success: false, error: 'Escalation not found.' };
  }
  return {
    success: true,
    data: {
      ...updated,
      message: 'Escalation has been resolved.',
    },
  };
}

/**
 * List pending escalations (for teachers/principal)
 */
export async function listPendingEscalations() {
  const escalations = await getPendingEscalations();
  return {
    success: true,
    data: {
      count: escalations.length,
      escalations,
    },
  };
}

export default {
  escalateToHuman,
  getEscalationStatus,
  resolveEscalation,
  listPendingEscalations,
};
