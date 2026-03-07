"""
Study Hub - Chat API Test
This script tests the chat functionality with the new API key.
"""

import requests
import json
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv('backend/.env')

def test_chat_api():
    """Test the chat API with a simple message"""
    print("🔍 Testing Chat API with new API key...")
    
    # Get the API key from environment
    api_key = os.getenv('OPENROUTER_API_KEY')
    if not api_key:
        print("❌ OPENROUTER_API_KEY not found in environment variables")
        return False
    
    print(f"✅ Using API key: {api_key[:10]}...{api_key[-10:]}")
    
    # Test the OpenRouter API directly
    url = "https://openrouter.ai/api/v1/chat/completions"
    
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "Study Hub - Test"
    }
    
    payload = {
        "model": "google/gemini-2.0-flash-exp:free",
        "messages": [
            {
                "role": "user",
                "content": "Hello, this is a test message from Study Hub. Please respond with a short greeting."
            }
        ],
        "max_tokens": 100,
        "temperature": 0.7
    }
    
    try:
        print("📤 Sending test message to OpenRouter API...")
        response = requests.post(url, headers=headers, json=payload, timeout=30)
        
        if response.status_code == 200:
            data = response.json()
            content = data['choices'][0]['message']['content']
            print(f"✅ Response received: {content}")
            return True
        else:
            print(f"❌ API returned status code: {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error testing chat API: {str(e)}")
        return False

def test_backend_health():
    """Test the backend health endpoint"""
    print("\n🔍 Testing Backend Health...")
    
    try:
        response = requests.get("http://localhost:5000/api/health", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Backend health: {data['status']}")
            print(f"✅ API status: {data['api_status']}")
            print(f"✅ Model: {data['model']}")
            return True
        else:
            print(f"❌ Backend health check failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Backend health check failed: {str(e)}")
        print("   Make sure the Flask backend is running on port 5000")
        return False

def main():
    print("=" * 50)
    print("  Study Hub - Chat API Test")
    print("=" * 50)
    
    # Test 1: Backend health
    backend_ok = test_backend_health()
    
    # Test 2: Direct API test
    api_ok = test_chat_api()
    
    print("\n" + "=" * 50)
    print("  Test Results")
    print("=" * 50)
    
    if backend_ok and api_ok:
        print("🎉 All tests passed! Chat should work correctly.")
        print("\nTo test in the application:")
        print("1. Make sure both backend and frontend are running")
        print("2. Visit http://localhost:3000/chat/new")
        print("3. Send a message and verify you get a response")
    else:
        print("⚠️  Some tests failed. Check the errors above.")
        
        if not backend_ok:
            print("\nBackend issues:")
            print("- Make sure the Flask backend is running (port 5000)")
            print("- Run START.bat or backend/run.bat")
            
        if not api_ok:
            print("\nAPI issues:")
            print("- Verify the API key is correct")
            print("- Check your internet connection")
            print("- Make sure the API key has not exceeded rate limits")

if __name__ == '__main__':
    main()