// Simple test script to verify frontend-backend connection
// Run this with: node test-connection.js

const BACKEND_URL = 'http://localhost:5000/api';

async function testHealthEndpoint() {
  console.log('🔍 Testing backend health endpoint...');
  try {
    const response = await fetch(`${BACKEND_URL}/health`);
    const data = await response.json();
    console.log('✅ Backend is healthy!');
    console.log('📊 Status:', data);
    return true;
  } catch (error) {
    console.error('❌ Backend health check failed:', error.message);
    return false;
  }
}

async function testChatEndpoint() {
  console.log('\n🔍 Testing chat endpoint...');
  try {
    const response = await fetch(`${BACKEND_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'user',
            content: 'Hello! Can you confirm the connection is working?'
          }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    console.log('✅ Chat endpoint responding!');
    console.log('📡 Receiving streaming response...');
    
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let content = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');
      
      for (const line of lines) {
        if (line.startsWith('0:')) {
          try {
            const text = JSON.parse(line.substring(2));
            content += text;
          } catch (e) {
            // Ignore parse errors
          }
        }
      }
    }

    if (content) {
      console.log('✅ Received response:', content.substring(0, 100) + '...');
    }
    
    return true;
  } catch (error) {
    console.error('❌ Chat endpoint test failed:', error.message);
    return false;
  }
}

async function runTests() {
  console.log('🚀 Testing Frontend-Backend Connection\n');
  console.log('=' .repeat(50));
  
  const healthOk = await testHealthEndpoint();
  
  if (!healthOk) {
    console.log('\n⚠️  Make sure the backend is running:');
    console.log('   cd backend');
    console.log('   python app.py');
    return;
  }
  
  await testChatEndpoint();
  
  console.log('\n' + '='.repeat(50));
  console.log('✨ Connection test complete!\n');
}

runTests();
