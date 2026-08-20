import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, 'backend', '.env') });

console.log('\n🔐 ===== API KEY VERIFICATION =====');
console.log('OpenAI API Key:', process.env.OPENAI_API_KEY ? '✅ Present' : '❌ Missing');
console.log('ElevenLabs API Key:', process.env.ELEVENLABS_API_KEY ? '✅ Present' : '❌ Missing');
console.log('Port:', process.env.PORT || '5001');
console.log('===================================\n');

// Test OpenAI connection if key exists
if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
  try {
    const { default: OpenAI } = await import('openai');
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    console.log('🔄 Testing OpenAI connection...');
    const models = await openai.models.list();
    console.log('✅ OpenAI connection successful!');
    console.log('📚 Available models:', models.data.slice(0, 3).map(m => m.id).join(', '));
  } catch (error) {
    console.log('❌ OpenAI connection failed:', error.message);
  }
} else {
  console.log('⚠️  OpenAI key not configured - Mock Mode active');
}

console.log('\n✅ Verification complete!');
console.log('🚀 To start the app: npm run dev');
