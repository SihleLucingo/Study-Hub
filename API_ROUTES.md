# API Routes Documentation

This document provides detailed documentation for all API routes in the StudyHub application. The application uses a Next.js frontend with a Flask backend, where the Next.js API routes act as proxies to the Flask backend.

## Table of Contents
1. [Chat API](#chat-api)
2. [Document Generation APIs](#document-generation-apis)
   - [Flashcards Generation](#flashcards-generation)
   - [Quiz Generation](#quiz-generation)
   - [Summary Generation](#summary-generation)
3. [Document Management APIs](#document-management-apis)
4. [User Management APIs](#user-management-apis)
5. [Chat History APIs](#chat-history-apis)
6. [Timetable APIs](#timetable-apis)
7. [Career Connect APIs](#career-connect-apis)

## Chat API

### POST /api/chat
Handles chat interactions with the AI assistant using streaming responses.

**Description**: This endpoint forwards chat messages to the Flask backend which connects to the OpenRouter API to generate AI responses. It supports streaming to provide real-time responses to the user.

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
- Streams AI responses in real-time
- Returns error messages if the backend is unreachable or returns an error

**Error Handling**:
- Returns 500 status with connection error message if Flask backend is not running
- Returns backend error responses with appropriate status codes

## Document Generation APIs

### Flashcards Generation

#### POST /api/generate-flashcards
Generates flashcards from document content using AI.

**Description**: Takes document content and generates educational flashcards. Checks if flashcards already exist in the database before generating new ones.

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

### Quiz Generation

#### POST /api/generate-quiz
Generates a multiple-choice quiz from document content using AI.

**Description**: Creates a 5-question multiple choice quiz based on document content. Checks if a quiz already exists before generating.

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

### Summary Generation

#### POST /api/generate-summary
Generates a summary of document content using AI.

**Description**: Creates a comprehensive summary of document content with key points and main concepts. Checks if a summary already exists before generating.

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

## Document Management APIs

### GET /api/documents
Retrieves all documents for a specific user.

**Query Parameters**:
- `user_id` (required): The ID of the user whose documents to retrieve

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

### POST /api/documents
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

### GET /api/documents/[id]
Retrieves a specific document by ID.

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

### PUT /api/documents/[id]
Updates a specific document.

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

### DELETE /api/documents/[id]
Deletes a specific document.

**Query Parameters**:
- `user_id` (required): The ID of the user who owns the document

**Response**:
```json
{
  "success": true
}
```

## User Management APIs

### POST /api/users/register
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

### POST /api/users/login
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

## Chat History APIs

### GET /api/chat/history/[document_id]
Retrieves chat history for a specific document.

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

### POST /api/chat/save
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

## Timetable APIs

### GET /api/timetables
Retrieves all timetables for a user.

**Query Parameters**:
- `user_id` (required): The ID of the user whose timetables to retrieve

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

### POST /api/timetables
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

## Career Connect APIs

### GET /api/jobs/saved
Retrieves all saved jobs for a user.

**Query Parameters**:
- `user_id` (required): The ID of the user whose saved jobs to retrieve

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

### POST /api/jobs/saved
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

### DELETE /api/jobs/saved/[job_id]
Deletes a saved job.

**Query Parameters**:
- `user_id` (required): The ID of the user who saved the job

**Response**:
```json
{
  "success": true
}
```