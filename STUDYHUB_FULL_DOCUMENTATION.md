# StudyHub - Complete Documentation

## Table of Contents
1. [Overview](#overview)
2. [System Architecture](#system-architecture)
3. [Technology Stack](#technology-stack)
4. [Project Structure](#project-structure)
5. [Setup and Installation](#setup-and-installation)
6. [Frontend Documentation](#frontend-documentation)
7. [Backend Documentation](#backend-documentation)
8. [Database Schema](#database-schema)
9. [API Documentation](#api-documentation)
10. [Authentication](#authentication)
11. [Features](#features)
12. [Development Guidelines](#development-guidelines)
13. [Deployment](#deployment)
14. [Troubleshooting](#troubleshooting)

## Overview

StudyHub is a comprehensive AI-powered educational platform that helps students organize their study materials, generate learning content, and manage their academic progress. The platform provides features like AI chat assistance, document management, flashcard generation, quiz creation, study timetable planning, and career job tracking.

## System Architecture

StudyHub follows a client-server architecture with a Next.js frontend and Flask backend:

```
┌─────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│   Next.js       │    │   Flask          │    │   OpenRouter     │
│   Frontend      │◄──►│   Backend        │◄──►│   AI Services    │
│                 │    │                  │    │                  │
└─────────────────┘    └──────────────────┘    └──────────────────┘
                              │
                              ▼
                       ┌─────────────┐
                       │  SQLite     │
                       │  Database   │
                       └─────────────┘
```

### Component Overview

1. **Frontend**: Next.js 15 with React 19, TypeScript, and Tailwind CSS
2. **Backend**: Flask API with SQLite database
3. **AI Services**: Integration with OpenRouter for AI-powered features
4. **Authentication**: Email/password with session management
5. **Data Storage**: SQLite for all application data

## Technology Stack

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript/JavaScript (React 19)
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI primitives
- **Icons**: Lucide React
- **Forms**: React Hook Form with Zod validation
- **State Management**: React Context API
- **Notifications**: Sonner
- **AI Integration**: Vercel AI SDK

### Backend
- **Framework**: Flask
- **Database**: SQLite
- **AI Integration**: OpenRouter API
- **Authentication**: Custom implementation
- **Data Validation**: Built-in validation

### Development Tools
- **Package Manager**: pnpm
- **Build Tool**: Next.js build system
- **Environment**: Python virtual environment
- **Testing**: Jest (frontend), pytest (backend)

## Project Structure

```
.
├── app/                          # Next.js frontend pages and API routes
│   ├── api/                      # API proxy routes to Flask backend
│   ├── career-connect/           # Career Connect feature pages
│   ├── chat/                     # Chat interface pages
│   ├── documents/                # Document viewer pages
│   ├── library/                  # Document library
│   ├── login/                    # Login page
│   ├── signup/                   # Signup page
│   └── timetable/                # Timetable feature pages
├── backend/                      # Flask backend application
│   ├── app.py                    # Main Flask application
│   ├── database.py               # Database layer
│   └── requirements.txt          # Python dependencies
├── components/                   # Reusable UI components
├── contexts/                     # React context providers
├── hooks/                        # Custom React hooks
├── lib/                          # Utility functions
└── public/                       # Static assets
```

## Setup and Installation

### Prerequisites
- Node.js 18+
- Python 3.8+
- pnpm
- SQLite (usually included with Python)

### Installation

1. **Frontend Setup**:
   ```bash
   pnpm install
   ```

2. **Backend Setup**:
   ```bash
   pip install -r backend/requirements.txt
   python backend/init_db.py
   ```

3. **Environment Configuration**:
   Create `.env.local` in the project root:
   ```env
   OPENROUTER_API_KEY=your-openrouter-api-key
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

### Running the Application

1. **Start Backend**:
   ```bash
   # Windows
   START.bat
   
   # Unix-like systems
   ./backend/run.sh
   ```

2. **Start Frontend**:
   ```bash
   pnpm dev
   ```

3. **Access Application**:
   Open `http://localhost:3000` in your browser

## Frontend Documentation

### Key Pages and Components

#### Chat Page (`app/chat/[id]/page.jsx`)
- Real-time chat interface with AI assistant
- Streaming responses for immediate feedback
- Message history display
- Responsive design for all devices

#### Document Management
- **Library Page** (`app/library/page.jsx`): Displays all user documents
- **Document Viewer** (`app/documents/[id]/page.jsx`): Shows document content with AI features

#### Authentication Pages
- **Login Page** (`app/login/page.jsx`): Email/password authentication
- **Signup Page** (`app/signup/page.jsx`): User registration
- **Forgot Password** (`app/forgot-password/page.jsx`): Password reset

#### AI Generation Features
- **Flashcards Generation**: Study flashcards from document content
- **Quiz Generation**: Multiple choice quizzes
- **Summary Generation**: Concise document summaries

#### Career Connect
- **Companies Page** (`app/career-connect/companies/page.jsx`): Job opportunities
- **Jobs Page** (`app/career-connect/jobs/page.jsx`): Job listings
- **Profile Page** (`app/career-connect/profile/page.jsx`): User profile

#### Timetable
- **Timetable Page** (`app/timetable/page.jsx`): Study timetable creation
- **Timetable View** (`app/timetable/view/page.jsx`): Visual timetable display

## Backend Documentation

### Core Components

#### Database Layer (`backend/database.py`)
Manages all database operations using SQLite with a context manager for safe connection handling.

#### Main Application (`backend/app.py`)
Flask application that handles API requests and integrates with OpenRouter API for AI features.

### Key Features

1. **User Management**: Registration, login, and profile management
2. **Document Management**: CRUD operations for study documents
3. **Chat System**: Real-time messaging with AI assistant
4. **AI Content Generation**: Flashcards, quizzes, summaries, and timetables
5. **Career Connect**: Job saving and tracking
6. **Timetable Management**: Study schedule creation and management

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
```

### Documents Table
```sql
CREATE TABLE documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    type TEXT DEFAULT 'text',
    file_path TEXT,
    url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)
```

### Chat Messages Table
```sql
CREATE TABLE chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id INTEGER NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
)
```

### Flashcards Table
```sql
CREATE TABLE flashcards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id INTEGER NOT NULL,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
)
```

### Quizzes Table
```sql
CREATE TABLE quizzes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
)
```

### Quiz Questions Table
```sql
CREATE TABLE quiz_questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quiz_id INTEGER NOT NULL,
    question TEXT NOT NULL,
    options TEXT NOT NULL,
    correct_answer INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
)
```

### Summaries Table
```sql
CREATE TABLE summaries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
)
```

### Timetables Table
```sql
CREATE TABLE timetables (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)
```

### Timetable Sessions Table
```sql
CREATE TABLE timetable_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timetable_id INTEGER NOT NULL,
    day TEXT NOT NULL,
    time TEXT NOT NULL,
    subject TEXT NOT NULL,
    topic TEXT,
    duration INTEGER,
    FOREIGN KEY (timetable_id) REFERENCES timetables(id) ON DELETE CASCADE
)
```

### Saved Jobs Table
```sql
CREATE TABLE saved_jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    job_title TEXT NOT NULL,
    company TEXT NOT NULL,
    location TEXT,
    job_type TEXT,
    description TEXT,
    url TEXT,
    saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)
```

## API Documentation

### Authentication Endpoints

#### POST /api/users/register
Registers a new user.

**Request Body**:
```json
{
  "email": "user@example.com",
  "fullName": "User Name",
  "password": "userpassword"
}
```

**Response**:
```json
{
  "success": true,
  "user_id": 123,
  "message": "User registered successfully"
}
```

#### POST /api/users/login
Authenticates a user.

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "userpassword"
}
```

**Response**:
```json
{
  "success": true,
  "user": {
    "id": 123,
    "email": "user@example.com",
    "fullName": "User Name"
  }
}
```

### Document Management Endpoints

#### GET /api/documents
Retrieves all documents for a user.

**Query Parameters**:
- `user_id` (required): User ID

**Response**:
```json
{
  "documents": [
    {
      "id": 123,
      "user_id": 456,
      "title": "Document Title",
      "content": "Document content...",
      "type": "text",
      "created_at": "2023-01-01T00:00:00",
      "updated_at": "2023-01-01T00:00:00"
    }
  ]
}
```

#### POST /api/documents
Creates a new document.

**Request Body**:
```json
{
  "user_id": 456,
  "title": "Document Title",
  "content": "Document content...",
  "type": "text"
}
```

**Response**:
```json
{
  "success": true,
  "document_id": 123
}
```

#### GET /api/documents/<int:document_id>
Retrieves a specific document.

**Response**:
```json
{
  "document": {
    "id": 123,
    "user_id": 456,
    "title": "Document Title",
    "content": "Document content...",
    "type": "text",
    "created_at": "2023-01-01T00:00:00",
    "updated_at": "2023-01-01T00:00:00"
  }
}
```

#### PUT /api/documents/<int:document_id>
Updates a document.

**Request Body**:
```json
{
  "title": "Updated Title",
  "content": "Updated content..."
}
```

**Response**:
```json
{
  "success": true,
  "message": "Document updated successfully"
}
```

#### DELETE /api/documents/<int:document_id>
Deletes a document.

**Query Parameters**:
- `user_id` (required): User ID

**Response**:
```json
{
  "success": true
}
```

### Chat Endpoints

#### POST /api/chat
Handles chat interactions with streaming support.

**Request Body**:
```json
{
  "messages": [
    {
      "role": "user|assistant",
      "content": "Message content"
    }
  ]
}
```

**Response**:
- Streams AI responses in real-time format: `0:"chunk content"\n`

#### GET /api/chat/history/<int:document_id>
Retrieves chat history for a document.

**Response**:
```json
{
  "messages": [
    {
      "id": 123,
      "document_id": 456,
      "role": "user|assistant",
      "content": "Message content",
      "created_at": "2023-01-01T00:00:00"
    }
  ]
}
```

#### POST /api/chat/save
Saves a chat message.

**Request Body**:
```json
{
  "document_id": 456,
  "role": "user|assistant",
  "content": "Message content"
}
```

**Response**:
```json
{
  "success": true,
  "message_id": 123
}
```

### AI Generation Endpoints

#### POST /api/generate-flashcards
Generates flashcards from document content.

**Request Body**:
```json
{
  "documentId": 123,
  "documentTitle": "Document Title",
  "documentContent": "Document content text..."
}
```

**Response**:
```json
{
  "flashcards": [
    {
      "question": "Question text",
      "answer": "Answer text"
    }
  ]
}
```

#### POST /api/generate-quiz
Generates a multiple-choice quiz.

**Request Body**:
```json
{
  "documentId": 123,
  "documentTitle": "Document Title",
  "documentContent": "Document content text..."
}
```

**Response**:
```json
{
  "questions": [
    {
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0
    }
  ]
}
```

#### POST /api/generate-summary
Generates a document summary.

**Request Body**:
```json
{
  "documentId": 123,
  "documentTitle": "Document Title",
  "documentContent": "Document content text..."
}
```

**Response**:
```json
{
  "summary": "Summary text with key points and main concepts..."
}
```

#### POST /api/generate-timetable
Generates a study timetable using AI.

**Request Body**:
```json
{
  "subjects": ["Math", "Science", "History"],
  "hoursPerDay": 4,
  "days": 7,
  "preferences": "Morning sessions for Math"
}
```

**Response**:
```json
{
  "timetable": [
    {
      "day": "Monday",
      "sessions": [
        {
          "time": "9:00 AM - 10:30 AM",
          "subject": "Math",
          "topic": "Algebra",
          "duration": 90
        }
      ]
    }
  ],
  "tips": ["Tip 1", "Tip 2"]
}
```

### Timetable Endpoints

#### GET /api/timetables
Retrieves all timetables for a user.

**Query Parameters**:
- `user_id` (required): User ID

**Response**:
```json
{
  "timetables": [
    {
      "id": 123,
      "user_id": 456,
      "title": "My Timetable",
      "created_at": "2023-01-01T00:00:00",
      "updated_at": "2023-01-01T00:00:00",
      "sessions": [
        {
          "id": 789,
          "timetable_id": 123,
          "day": "Monday",
          "time": "9:00 AM - 10:30 AM",
          "subject": "Math",
          "topic": "Algebra",
          "duration": 90
        }
      ]
    }
  ]
}
```

#### POST /api/timetables
Creates a new timetable.

**Request Body**:
```json
{
  "user_id": 456,
  "title": "My Timetable",
  "sessions": [
    {
      "day": "Monday",
      "time": "9:00 AM - 10:30 AM",
      "subject": "Math",
      "topic": "Algebra",
      "duration": 90
    }
  ]
}
```

**Response**:
```json
{
  "success": true,
  "timetable_id": 123
}
```

### Career Connect Endpoints

#### GET /api/jobs/saved
Retrieves all saved jobs for a user.

**Query Parameters**:
- `user_id` (required): User ID

**Response**:
```json
{
  "jobs": [
    {
      "id": 123,
      "user_id": 456,
      "job_title": "Software Engineer",
      "company": "Tech Corp",
      "location": "New York, NY",
      "job_type": "Full-time",
      "description": "Job description...",
      "url": "https://example.com/job/123",
      "saved_at": "2023-01-01T00:00:00"
    }
  ]
}
```

#### POST /api/jobs/saved
Saves a job for a user.

**Request Body**:
```json
{
  "user_id": 456,
  "job_title": "Software Engineer",
  "company": "Tech Corp",
  "location": "New York, NY",
  "job_type": "Full-time",
  "description": "Job description...",
  "url": "https://example.com/job/123"
}
```

**Response**:
```json
{
  "success": true,
  "job_id": 123
}
```

#### DELETE /api/jobs/saved/<int:job_id>
Deletes a saved job.

**Query Parameters**:
- `user_id` (required): User ID

**Response**:
```json
{
  "success": true
}
```

## Authentication

StudyHub implements a custom authentication system with email and password. The system includes:

1. **User Registration**: New users can create accounts with email, full name, and password
2. **User Login**: Existing users can authenticate with email and password
3. **Session Management**: User sessions are managed through React Context
4. **Protected Routes**: Most pages require authentication to access

In production, passwords should be properly hashed for security.

## Features

### AI Chat Assistant
The AI chat assistant provides real-time help with study materials. It uses streaming responses for immediate feedback and maintains conversation history for context.

### Document Management
Users can create, view, edit, and delete study documents. Each document can be associated with AI-generated content like flashcards, quizzes, and summaries.

### AI Content Generation
StudyHub can automatically generate educational content from documents:
- **Flashcards**: Study cards with questions and answers
- **Quizzes**: Multiple-choice assessments
- **Summaries**: Concise overviews of document content
- **Timetables**: Personalized study schedules

### Career Connect
The Career Connect feature allows users to save and track job opportunities. It includes job listings, company information, and application tracking.

### Timetable Planner
The timetable planner helps students organize their study schedule. Users can generate AI-powered timetables or create custom schedules.

## Development Guidelines

### Code Structure
Follow the existing patterns in the codebase:
- API routes in `app/api/`
- Pages in `app/` directory
- Reusable components in `components/`
- Business logic in `lib/`
- Database operations in `backend/database.py`

### Naming Conventions
- Use camelCase for JavaScript/TypeScript variables and functions
- Use snake_case for Python variables and functions
- Use PascalCase for React components
- Use UPPER_CASE for constants

### Error Handling
- Implement proper error boundaries in React components
- Handle API errors gracefully with user-friendly messages
- Log errors appropriately for debugging

### Testing
- Write unit tests for critical functionality
- Test API endpoints with various input scenarios
- Validate user inputs on both frontend and backend

### Security
- Sanitize user inputs
- Use parameterized queries to prevent SQL injection
- Implement proper authentication checks
- Protect sensitive environment variables

## Deployment

### Backend Deployment
1. Set environment variables:
   ```env
   FLASK_ENV=production
   OPENROUTER_API_KEY=your-api-key
   ```
2. Use gunicorn for production:
   ```bash
   gunicorn -w 4 -b 0.0.0.0:5000 backend.app:app
   ```

### Frontend Deployment
1. Build the app:
   ```bash
   pnpm build
   ```
2. Deploy to platforms like:
   - Vercel (recommended)
   - Netlify
   - AWS Amplify

### Environment Configuration for Production
Update `.env.local`:
```env
NEXT_PUBLIC_API_URL=https://your-backend-url.com/api
```

## Troubleshooting

### Backend Issues

**Problem: "Connection refused" error**
- Solution: Make sure the backend server is running

**Problem: Backend won't start**
- Solution: Check if port 5000 is already in use
- Change port in environment variables: `PORT=5001`

### Frontend Issues

**Problem: API calls failing**
- Solution: Check `.env.local` has correct backend URL
- Verify backend is running at the specified URL

**Problem: "Module not found" errors**
- Solution: Reinstall dependencies: `pnpm install`

### AI Integration Issues

**Problem: OpenRouter API errors**
- Solution: Check API key in environment variables
- Verify internet connectivity

**Problem: Slow AI responses**
- Solution: Check OpenRouter service status
- Consider using a different AI model