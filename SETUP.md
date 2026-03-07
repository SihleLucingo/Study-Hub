# Study Hub - Complete Setup Guide

This guide will help you set up the complete Study Hub application with Flask backend and Ollama AI integration.

## Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
2. **Python** (v3.8 or higher) - [Download](https://www.python.org/)
3. **pnpm** - Install with: `npm install -g pnpm`
4. **Ollama** - [Download](https://ollama.ai/)

## Step 1: Install Ollama

### Windows
1. Download Ollama from https://ollama.ai/download/windows
2. Run the installer
3. Ollama will start automatically

### macOS
```bash
curl -fsSL https://ollama.ai/install.sh | sh
```

### Linux
```bash
curl -fsSL https://ollama.ai/install.sh | sh
```

### Verify Ollama Installation
```bash
ollama --version
```

## Step 2: Download an AI Model

Choose and download one of these models:

### Recommended: Llama 3.2 (Fast and capable)
```bash
ollama pull llama3.2
```

### Alternative Options:
```bash
# Lightweight model (faster, less accurate)
ollama pull llama3.2:1b

# Mistral (good balance)
ollama pull mistral

# Llama 2 (stable, older)
ollama pull llama2
```

### Verify Model Installation
```bash
ollama list
```

## Step 3: Set Up the Backend

1. **Navigate to the backend directory:**
```bash
cd backend
```

2. **Create and activate a virtual environment:**

Windows:
```bash
python -m venv venv
.\venv\Scripts\activate
```

macOS/Linux:
```bash
python3 -m venv venv
source venv/bin/activate
```

3. **Install Python dependencies:**
```bash
pip install -r requirements.txt
```

4. **Create environment file:**
```bash
# Windows
copy .env.example .env

# macOS/Linux
cp .env.example .env
```

5. **Edit `.env` file (optional):**
Open `.env` and customize if needed:
```env
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2
FLASK_ENV=development
PORT=5000
```

6. **Start the Flask backend:**

Windows:
```bash
.\run.bat
```

macOS/Linux:
```bash
chmod +x run.sh
./run.sh
```

Or manually:
```bash
python app.py
```

The backend should now be running at `http://localhost:5000`

7. **Verify backend is working:**
Open in browser: http://localhost:5000/api/health

You should see:
```json
{
  "status": "healthy",
  "ollama": "running",
  "model": "llama3.2",
  "timestamp": "..."
}
```

## Step 4: Set Up the Frontend

1. **Open a new terminal** and navigate to the project root:
```bash
cd ..
```

2. **Install frontend dependencies:**
```bash
pnpm install
```

3. **Create environment file:**
```bash
# Windows
copy .env.local.example .env.local

# macOS/Linux
cp .env.local.example .env.local
```

4. **Edit `.env.local`:**
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

5. **Start the development server:**
```bash
pnpm dev
```

The frontend should now be running at `http://localhost:3000`

## Step 5: Test the Application

1. **Open your browser** and go to `http://localhost:3000`
2. **Test the chat feature** - Try asking a question
3. **Test flashcard generation** - Create a document and generate flashcards
4. **Test quiz generation** - Generate a quiz from a document
5. **Test summary generation** - Generate a summary
6. **Test timetable generation** - Create a study timetable

## Architecture Overview

```
┌─────────────────────────────────────┐
│   Frontend (Next.js)                │
│   http://localhost:3000             │
│   - React Components                │
│   - UI/UX                           │
└────────────┬────────────────────────┘
             │ HTTP Requests
             ▼
┌─────────────────────────────────────┐
│   Backend (Flask)                   │
│   http://localhost:5000             │
│   - API Routes                      │
│   - Request Processing              │
└────────────┬────────────────────────┘
             │ Ollama API Calls
             ▼
┌─────────────────────────────────────┐
│   Ollama (AI Engine)                │
│   http://localhost:11434            │
│   - LLM Processing                  │
│   - Model: llama3.2                 │
└─────────────────────────────────────┘
```

## Available Scripts

### Backend
```bash
# Start development server
python app.py

# Start with gunicorn (production)
gunicorn -w 4 -b 0.0.0.0:5000 app:app

# Quick start (Windows)
.\run.bat

# Quick start (macOS/Linux)
./run.sh
```

### Frontend
```bash
# Development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Lint code
pnpm lint
```

## Troubleshooting

### Backend Issues

**Problem: "Connection refused" error**
- Solution: Make sure Ollama is running: `ollama serve`

**Problem: "Model not found" error**
- Solution: Pull the model: `ollama pull llama3.2`

**Problem: Backend won't start**
- Solution: Check if port 5000 is already in use
- Change port in `backend/.env`: `PORT=5001`

**Problem: CORS errors**
- Solution: Make sure flask-cors is installed: `pip install flask-cors`

### Frontend Issues

**Problem: API calls failing**
- Solution: Check `.env.local` has correct backend URL
- Verify backend is running at `http://localhost:5000`

**Problem: "Module not found" errors**
- Solution: Reinstall dependencies: `pnpm install`

### Ollama Issues

**Problem: Ollama not responding**
- Solution: Restart Ollama service
  - Windows: Restart from system tray
  - macOS/Linux: `systemctl restart ollama` or `ollama serve`

**Problem: Slow responses**
- Solution: Try a smaller model: `ollama pull llama3.2:1b`

**Problem: Out of memory**
- Solution: Use a lighter model or close other applications

## API Endpoints Reference

### Chat
```http
POST /api/chat
Content-Type: application/json

{
  "messages": [
    {"role": "user", "content": "Hello!"}
  ]
}
```

### Generate Flashcards
```http
POST /api/generate-flashcards
Content-Type: application/json

{
  "documentId": "123",
  "documentTitle": "My Notes",
  "documentContent": "Content here..."
}
```

### Generate Quiz
```http
POST /api/generate-quiz
Content-Type: application/json

{
  "documentId": "123",
  "documentTitle": "My Notes",
  "documentContent": "Content here..."
}
```

### Generate Summary
```http
POST /api/generate-summary
Content-Type: application/json

{
  "documentId": "123",
  "documentTitle": "My Notes",
  "documentContent": "Content here..."
}
```

### Generate Timetable
```http
POST /api/generate-timetable
Content-Type: application/json

{
  "subjects": ["Math", "Science"],
  "hoursPerDay": 4,
  "days": 7,
  "preferences": "Morning study"
}
```

## Production Deployment

### Backend
1. Set `FLASK_ENV=production` in `.env`
2. Use gunicorn: `gunicorn -w 4 -b 0.0.0.0:5000 app:app`
3. Deploy to services like:
   - Heroku
   - Railway
   - DigitalOcean
   - AWS EC2

### Frontend
1. Build the app: `pnpm build`
2. Deploy to:
   - Vercel (recommended)
   - Netlify
   - AWS Amplify

### Update `.env.local` for production:
```env
NEXT_PUBLIC_API_URL=https://your-backend-url.com/api
```

## Tips for Best Performance

1. **Use GPU acceleration** (if available):
   - Ollama automatically uses GPU when available
   - Check with: `ollama ps`

2. **Choose the right model**:
   - Fast responses: `llama3.2:1b`
   - Balanced: `llama3.2`
   - Quality: `mistral`

3. **Optimize backend**:
   - Use multiple workers with gunicorn
   - Enable caching for repeated requests

4. **Monitor resources**:
   - Watch memory usage: Ollama can use significant RAM
   - Monitor CPU/GPU usage

## Next Steps

- Customize the AI prompts in `backend/app.py`
- Add more AI features
- Integrate a database for storing documents
- Add user authentication
- Deploy to production

## Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Review the logs in terminal
3. Verify all services are running
4. Check firewall/antivirus settings

## License

MIT License - Feel free to use and modify for your needs.
