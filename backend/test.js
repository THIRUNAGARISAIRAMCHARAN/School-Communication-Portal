import { initializeDatabase, seedDatabase, getDb } from './src/db/database.js';
import llmService from './src/services/llmService.js';
import escalationService from './src/tools/escalation.js';
import { v4 as uuidv4 } from 'uuid';

async function runTests() {
  console.log('🧪 Starting XYZ AI School Assistant Test Suite...\n');
  let passed = 0;
  let failed = 0;
  
  const assert = (condition, message) => {
    if (condition) {
      console.log(`✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${message}`);
      failed++;
    }
  };

  try {
    // 1. Database Connection & Setup
    console.log('--- Testing Database ---');
    await initializeDatabase();
    await seedDatabase();
    const db = await getDb();
    const userCount = await db.get('SELECT COUNT(*) as c FROM users');
    assert(userCount.c > 0, 'Database connected and seeded successfully.');

    // 2. User Roles & Mock API calls
    console.log('\n--- Testing Roles & Mock APIs ---');
    const sessionId = uuidv4();

    // Student Test
    const studentContext = { displayName: 'Rahul', role: 'student' };
    const studentRes = await llmService.processMessage({
      message: 'What is my attendance?',
      sessionId, userId: 'student123', role: 'student', language: 'en',
      agentConfig: { systemPrompt: 'You are a student assistant.' },
      userContext: studentContext
    });
    assert(studentRes.content.includes('91'), 'Student attendance returned correctly (91.1%).');

    // Parent Test
    const parentContext = { displayName: 'Mr. Sharma', role: 'parent', metadata: { childName: 'Rahul Sharma' } };
    const parentRes = await llmService.processMessage({
      message: 'How much attendance does my child have?',
      sessionId, userId: 'parent123', role: 'parent', language: 'en',
      agentConfig: { systemPrompt: 'You are a parent assistant.' },
      userContext: parentContext
    });
    assert(parentRes.content.includes('91'), "Parent retrieved child's attendance correctly.");

    // Principal Test
    const principalContext = { displayName: 'Dr. Singh', role: 'principal' };
    const principalRes = await llmService.processMessage({
      message: 'What is overall attendance?',
      sessionId, userId: 'principal123', role: 'principal', language: 'en',
      agentConfig: { systemPrompt: 'You are a principal assistant.' },
      userContext: principalContext
    });
    assert(principalRes.content.toLowerCase().includes('analytics') || principalRes.content.includes('90.7%'), 'Principal received analytics data.');

    // 3. Escalation System
    console.log('\n--- Testing Escalation System ---');
    const escRes = await escalationService.escalateToHuman(sessionId, 'student123', 'I am bullied', 'urgent');
    assert(escRes.success === true && escRes.data.status === 'pending', 'Escalation created successfully.');
    
    // Check pending escalations
    const pendingList = await escalationService.listPendingEscalations();
    assert(pendingList.data.count >= 1, 'Escalation exists in pending list.');

    // Resolve escalation
    const resolveRes = await escalationService.resolveEscalation(escRes.data.escalationId, 'Handled by teacher');
    assert(resolveRes.success === true && resolveRes.data.status === 'completed', 'Escalation resolved successfully.');

    // 4. WebSocket & Health (Simulated API via fetch)
    const port = process.env.PORT || 5001;
    console.log(`\n--- Testing Network Services (Server on port ${port}) ---`);
    try {
      const healthReq = await fetch(`http://localhost:${port}/api/health`);
      if (healthReq.ok) {
        const healthData = await healthReq.json();
        assert(healthData.status === 'ok' && healthData.database === 'connected', 'Health check endpoint is live and responding correctly.');
      } else {
        console.warn(`⚠️ Server not running on ${port}, skipping live HTTP test.`);
      }
    } catch(e) {
      console.warn(`⚠️ Server not running on ${port}, skipping live HTTP test.`);
    }

    // Close DB
    const dbHandle = await getDb();
    await dbHandle.close();

  } catch (err) {
    console.error('\n💥 CRITICAL TEST FAILURE:', err);
    failed++;
  }

  console.log('\n' + '='.repeat(40));
  console.log(`🏁 TESTS COMPLETE: ${passed} Passed, ${failed} Failed`);
  if (failed > 0) process.exit(1);
  process.exit(0);
}

runTests();
