import * as mockApis from '../tools/mockApis.js';
import { escalateToHuman } from '../tools/escalation.js';

/* ──────────────────────────────────────
   Tool Execution Service
   Maps tool names → implementations
   ────────────────────────────────────── */

const TOOL_REGISTRY = {
  getAttendance:      (args) => mockApis.getAttendance(args.studentName),
  markAttendance:     (args) => mockApis.markAttendance(args.studentName, args.status),
  getSchoolAnalytics: ()     => mockApis.getSchoolAnalytics(),
  getChildAttendance: (args) => mockApis.getChildAttendance(args.parentId, args.childName),
  getGrades:          (args) => mockApis.getGrades(args.studentName),
  getFeeDetails:      (args) => mockApis.getFeeDetails(args.studentName),
  getTimetable:       (args) => mockApis.getTimetable(args.className),
  getUpcomingEvents:  ()     => mockApis.getUpcomingEvents(),
};

/* ──────────────────────────────────────
   Role → Tool Permission Matrix
   ────────────────────────────────────── */
const ROLE_TOOL_PERMISSIONS = {
  student: [
    'getAttendance',     // own attendance only
    'getGrades',         // own grades only
    'getTimetable',
    'getUpcomingEvents',
    'getFeeDetails',     // own fees only
    'escalateToHuman',
  ],
  parent: [
    'getChildAttendance',
    'getGrades',
    'getTimetable',
    'getUpcomingEvents',
    'getFeeDetails',
    'escalateToHuman',
  ],
  teacher: [
    'getAttendance',
    'markAttendance',
    'getGrades',
    'getTimetable',
    'getUpcomingEvents',
    'escalateToHuman',
  ],
  principal: [
    'getAttendance',
    'markAttendance',
    'getSchoolAnalytics',
    'getGrades',
    'getFeeDetails',
    'getTimetable',
    'getUpcomingEvents',
    'escalateToHuman',
  ],
};

/**
 * Get allowed tools for a given role
 */
export function getToolsForRole(role) {
  const allowed = ROLE_TOOL_PERMISSIONS[role] || [];
  return mockApis.toolDefinitions.filter((t) => allowed.includes(t.function.name));
}

/**
 * Execute a tool call from the LLM
 */
export async function executeTool(toolName, args, context = {}) {
  const { role, sessionId, userId } = context;

  // Permission check
  const allowed = ROLE_TOOL_PERMISSIONS[role] || [];
  if (!allowed.includes(toolName)) {
    return {
      success: false,
      error: `You do not have permission to use the "${toolName}" tool.`,
    };
  }

  // Special handling for escalation (needs session context)
  if (toolName === 'escalateToHuman') {
    return escalateToHuman(sessionId, userId, args.reason, args.priority || 'normal');
  }

  // Look up and execute the tool
  const handler = TOOL_REGISTRY[toolName];
  if (!handler) {
    return { success: false, error: `Unknown tool: "${toolName}"` };
  }

  try {
    const result = handler(args);
    return result;
  } catch (err) {
    console.error(`Tool execution error (${toolName}):`, err);
    return { success: false, error: `Tool "${toolName}" encountered an error.` };
  }
}

export default { getToolsForRole, executeTool };
