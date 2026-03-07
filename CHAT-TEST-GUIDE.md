# Study Hub - Chat Test Guide

This guide will help you verify that the chat functionality is working correctly with the new API key.

## 📋 Prerequisites

Before testing, make sure:

1. **Backend is running** on port 5000
2. **Frontend is running** on port 3000
3. **API key is correctly configured** in `backend/.env`

## 🚀 Quick Test (Recommended)

### Option 1: Python Test Script

Run the test script to verify the API key and backend:

```bash
python test_chat.py
```

Expected output:
```
✅ Using API key: sk-or-v1-645693...48cd0f
📤 Sending test message to OpenRouter API...
✅ Response received: Hello! I'm the Study Hub test assistant...
✅ Backend health: healthy
✅ API status: running
🎉 All tests passed! Chat should work correctly.
```

### Option 2: Test Page

Visit the test page in your browser:

http://localhost:3000/test-chat

1. Type a message in the input field
2. Press Enter or click Send
3. Wait for the AI response

Expected behavior:
- Message appears on the right (user message)
- Loading spinner appears
- AI response appears on the left
- No errors in the browser console

## 🔧 Manual Verification

### Check API Key Configuration

Verify the API key in `backend/.env`:

```
OPENROUTER_API_KEY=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
OPENROUTER_MODEL=google/gemini-2.0-flash-exp:free
```

### Check Backend Health

Visit: http://localhost:5000/api/health

Expected response:
```json
{
  "status": "healthy",
  "api": "OpenRouter",
  "api_status": "running",
  "model": "google/gemini-2.0-flash-exp:free",
  "database": "connected"
}
```

### Check Frontend Environment

Verify `NEXT_PUBLIC_API_URL` in `.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## 🐛 Troubleshooting

### Common Issues and Solutions

**Issue**: "Cannot connect to backend server"
**Solution**: 
- Make sure Flask backend is running
- Check if port 5000 is in use
- Run `START.bat` or `backend/run.bat`

**Issue**: "API key invalid" or "Authentication failed"
**Solution**:
- Verify API key in `backend/.env`
- Check for typos
- Ensure the key has not expired

**Issue**: "Rate limit exceeded"
**Solution**:
- Wait a few minutes and try again
- The free tier has rate limits

**Issue**: No response from AI
**Solution**:
- Check browser console for errors
- Verify internet connection
- Check backend terminal for errors

## ✅ Success Criteria

The chat is working correctly if:

1. ✅ Python test script passes
2. ✅ Test page receives AI responses
3. ✅ No errors in browser console
4. ✅ Backend health check shows "healthy"
5. ✅ Regular chat pages work (http://localhost:3000/chat/new)

## 🎉 You're Done!

If all tests pass, the chat functionality is working correctly with the new API key!

You can now:
- Use the chat feature in documents
- Create new chats
- Ask questions and get AI responses
- Enjoy all Study Hub features

---

**Need Help?**
- Check browser console (F12) for errors
- Check backend terminal for logs
- Verify all servers are running
- Contact support if issues persist