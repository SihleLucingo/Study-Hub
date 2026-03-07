# Backend API Documentation

This document provides detailed documentation for the Flask backend API of the StudyHub application. The backend handles all database operations, AI integrations, and business logic.

## Table of Contents
1. [Overview](#overview)
2. [Setup and Configuration](#setup-and-configuration)
3. [Database Schema](#database-schema)
4. [API Endpoints](#api-endpoints)
   - [Authentication](#authentication)
   - [Documents](#documents)
   - [Chat](#chat)
   - [AI Generation](#ai-generation)
   - [Timetables](#timetables)
   - [Career Connect](#career-connect)
5. [AI Integration](#ai-integration)
6. [Error Handling](#error-handling)

## Overview

The Flask backend serves as the core of the StudyHub application, providing RESTful APIs for all frontend interactions. It handles:
- User authentication and management
- Document storage and retrieval
- Chat message handling with streaming support
- AI-powered content generation (flashcards, quizzes, summaries)
- Timetable management
- Career-related features (job saving)

## Setup and Configuration

### Environment Variables
The backend requires the following environment variables:
- `OPENROUTER_API_KEY`: API key for OpenRouter service
- `OPENROUTER_MODEL`: AI model to use (default: google/gemini-2.0-flash-exp:free)
- `PORT`: Port to run the server on (default: 5000)
- `FLASK_ENV`: Environment (development/production)

### Running the Server
```bash
# Using the provided script
./run.sh  # On Unix-like systems
run.bat   # On Windows

# Or directly with Python
python app.py
```

## Database Schema

The application uses SQLite with the following tables:

### Users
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

### Documents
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

### Chat Messages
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

### Flashcards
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

### Quizzes
```sql
CREATE TABLE quizzes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
)
```

### Quiz Questions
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

### Summaries
```sql
CREATE TABLE summaries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
)
```

### Timetables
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

### Timetable Sessions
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

### Saved Jobs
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

## API Endpoints

### Authentication

#### POST /api/users/register
Registers a new user.

**Request Body**:
```json
{
  "email": "user@example.com",
  "full_name": "User Name",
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

### Documents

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
      "file_path": null,
      "url": null,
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
    "file_path": null,
    "url": null,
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

### Chat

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

### AI Generation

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

### Timetables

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

### Career Connect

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

## AI Integration

The backend integrates with OpenRouter API to provide AI-powered features:

### Configuration
- **Provider**: OpenRouter
- **Default Model**: google/gemini-2.0-flash-exp:free
- **API Key**: Required via `OPENROUTER_API_KEY` environment variable

### Features
1. **Chat Assistant**: Real-time conversational AI
2. **Content Generation**: Flashcards, quizzes, and summaries
3. **Timetable Generation**: AI-generated study schedules

### Implementation Details
- Uses streaming for chat responses to provide real-time feedback
- Implements error handling for API connectivity issues
- Caches generated content in the database to avoid regeneration
- Limits content length to prevent API overload

## Error Handling

The backend implements comprehensive error handling:

### Common Error Responses
```json
{
  "error": "Error message",
  "details": "Additional details (optional)"
}
```

### Status Codes
- `200`: Success
- `400`: Bad Request (missing parameters, invalid data)
- `401`: Unauthorized
- `404`: Not Found
- `500`: Internal Server Error
- `503`: Service Unavailable

### Special Error Handling
- Connection errors to OpenRouter API
- Database operation failures
- Invalid request formats
- Missing required parameters