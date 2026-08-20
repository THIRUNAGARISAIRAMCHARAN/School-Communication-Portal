import OpenAI from 'openai';
import { getSystemPrompt } from '../agents/baseAgent.js';
import { callMockAPI } from '../tools/mockApis.js';

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_AVAILABLE = Boolean(OPENAI_API_KEY && 
                          OPENAI_API_KEY.trim() !== '' && 
                          OPENAI_API_KEY !== 'your_openai_api_key_here');

console.log('\n🔐 ===== OPENAI STATUS =====');
console.log('OPENAI_API_KEY present:', !!OPENAI_API_KEY);
console.log('OPENAI_AVAILABLE:', OPENAI_AVAILABLE);
console.log('===========================\n');

let openai = null;
if (OPENAI_AVAILABLE) {
  openai = new OpenAI({
    apiKey: OPENAI_API_KEY
  });
  console.log('✅ OpenAI service initialized - REAL MODE');
} else {
  console.log('⚠️ OpenAI unavailable - Using MOCK MODE');
}

export async function processMessage({ message, userId, role, language, sessionId, history = [] }) {
  return processChatMessage({ message, userId, role, language, sessionId, history });
}

export async function processChatMessage({ message, userId, role, language, sessionId, history = [] }) {
  console.log('📨 Processing message:', message);
  console.log('👤 Role:', role);
  console.log('🔧 Mode:', OPENAI_AVAILABLE ? 'REAL' : 'MOCK');
  
  try {
    if (OPENAI_AVAILABLE && openai) {
      console.log('🔄 Using REAL OpenAI...');
      return await processWithOpenAI({ message, userId, role, language, sessionId, history });
    } else {
      console.log('🔄 Using MOCK mode...');
      return await processWithMock({ message, userId, role, language, sessionId, history });
    }
  } catch (error) {
    console.error('❌ Chat error:', error);
    console.log('🔄 Falling back to MOCK mode...');
    return await processWithMock({ message, userId, role, language, sessionId, history });
  }
}

async function processWithOpenAI({ message, userId, role, language, history = [] }) {
  console.log('🤖 Processing with OpenAI...');
  
  const systemPrompt = getSystemPrompt(role, language);
  
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-10),
    { role: 'user', content: message }
  ];

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: messages,
      tools: [
        {
          type: 'function',
          function: {
            name: 'call_mock_api',
            description: 'Get attendance, marks, or school data',
            parameters: {
              type: 'object',
              properties: {
                action: {
                  type: 'string',
                  enum: ['get_attendance', 'mark_attendance', 'get_school_analytics']
                },
                studentName: { type: 'string' },
                studentId: { type: 'string' },
                date: { type: 'string' },
                status: { type: 'string', enum: ['present', 'absent'] }
              },
              required: ['action']
            }
          }
        }
      ],
      tool_choice: 'auto',
      temperature: 0.7
    });

    console.log('✅ OpenAI response received');

    const assistantMessage = response.choices[0].message;

    if (assistantMessage.tool_calls) {
      console.log('🔧 Tool calls detected:', assistantMessage.tool_calls.length);
      const toolResults = [];
      
      for (const toolCall of assistantMessage.tool_calls) {
        const functionName = toolCall.function.name;
        const args = JSON.parse(toolCall.function.arguments);
        console.log(`  📞 Calling: ${functionName} with`, args);

        if (functionName === 'call_mock_api') {
          const result = await callMockAPI(args);
          console.log('  ✅ Tool result:', result);
          toolResults.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: JSON.stringify(result)
          });
        }
      }

      const finalResponse = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [...messages, assistantMessage, ...toolResults],
        temperature: 0.7
      });

      console.log('✅ Final OpenAI response sent');
      return {
        message: finalResponse.choices[0].message.content,
        content: finalResponse.choices[0].message.content,
        role: 'assistant',
        mode: 'openai'
      };
    }

    console.log('✅ OpenAI response sent (no tools)');
    return {
      message: assistantMessage.content,
      content: assistantMessage.content,
      role: 'assistant',
      mode: 'openai'
    };
  } catch (error) {
    console.error('❌ OpenAI error:', error);
    throw error;
  }
}

async function processWithMock({ message, userId, role, language, sessionId, history = [] }) {
  console.log('📝 Processing with MOCK mode...');
  
  const lowerMsg = message.toLowerCase();
  let response = '';
  
  if (lowerMsg.includes('attendance') && (role === 'student' || role === 'parent')) {
    const name = role === 'student' ? 'you' : 'your child';
    response = `📊 Based on our records, ${name} have 91.2% attendance. You've been present for 27 out of 30 days. Would you like to see the detailed attendance report?`;
  }
  else if (lowerMsg.includes('mark') && lowerMsg.includes('attendance') && role === 'teacher') {
    response = "✅ I've marked the attendance for today. All students are marked as present. Would you like to mark any specific student as absent?";
  }
  else if ((lowerMsg.includes('overall') || lowerMsg.includes('analytics') || lowerMsg.includes('school')) && role === 'principal') {
    response = "📊 Overall school attendance is at 87.5% today. Class 10A leads with 92%, followed by 10B at 88%, 9A at 85%, and 9B at 85%. Would you like a detailed breakdown?";
  }
  else if (lowerMsg.includes('hello') || lowerMsg.includes('hi') || lowerMsg.includes('hey')) {
    const greetings = {
      student: "Hello! 👋 How can I help you with your studies today?",
      parent: "Hello! 👋 How can I assist you with your child's education?",
      teacher: "Hello! 👋 Ready to help you manage your classroom.",
      principal: "Hello! 👋 Ready to review school analytics."
    };
    response = greetings[role] || "Hello! 👋 How can I help you today?";
  }
  else {
    response = "I'm here to help with school-related queries. You can ask me about attendance, grades, or school activities. What would you like to know?";
  }

  console.log('📝 Mock response:', response);
  
  return {
    message: response,
    content: response,
    role: 'assistant',
    mode: 'mock'
  };
}

export default { processChatMessage, processMessage };
