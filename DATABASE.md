# Database Layer Documentation

This document provides detailed documentation for the database layer of the StudyHub application. The database layer is implemented using SQLite with a Python interface.

## Table of Contents
1. [Overview](#overview)
2. [Database Schema](#database-schema)
3. [Database Functions](#database-functions)
   - [User Operations](#user-operations)
   - [Document Operations](#document-operations)
   - [Chat Operations](#chat-operations)
   - [Flashcard Operations](#flashcard-operations)
   - [Quiz Operations](#quiz-operations)
   - [Summary Operations](#summary-operations)
   - [Timetable Operations](#timetable-operations)
   - [Saved Jobs Operations](#saved-jobs-operations)
   - [User Preferences Operations](#user-preferences-operations)
4. [Database Initialization](#database-initialization)
5. [Connection Management](#connection-management)

## Overview

The database layer provides a clean interface for all database operations in the StudyHub application. It uses SQLite as the database engine and implements a context manager for safe connection handling.

Key features:
- Automatic transaction management
- Connection pooling through context managers
- Comprehensive error handling
- Data integrity through foreign key constraints
- Performance optimization through indexing

## Database Schema

### Users Table
Stores user account information.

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
Stores user documents.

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
Stores chat history associated with documents.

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
Stores AI-generated flashcards for documents.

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
Stores quiz information.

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
Stores individual questions for quizzes.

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
Stores AI-generated summaries for documents.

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
Stores user timetables.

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
Stores individual study sessions within timetables.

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
Stores career-related job listings saved by users.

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

### User Preferences Table
Stores user-specific preferences.

```sql
CREATE TABLE user_preferences (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE NOT NULL,
    theme TEXT DEFAULT 'dark',
    preferences TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)
```

### Indexes
Performance indexes for frequently queried columns:

```sql
CREATE INDEX idx_documents_user_id ON documents(user_id)
CREATE INDEX idx_chat_messages_document_id ON chat_messages(document_id)
CREATE INDEX idx_flashcards_document_id ON flashcards(document_id)
CREATE INDEX idx_quizzes_document_id ON quizzes(document_id)
CREATE INDEX idx_timetables_user_id ON timetables(user_id)
CREATE INDEX idx_saved_jobs_user_id ON saved_jobs(user_id)
```

## Database Functions

### User Operations

#### create_user(email, full_name, password_hash)
Creates a new user account.

**Parameters**:
- `email` (str): User's email address (must be unique)
- `full_name` (str): User's full name
- `password_hash` (str): Hashed password

**Returns**: User ID of the newly created user

#### get_user_by_email(email)
Retrieves a user by their email address.

**Parameters**:
- `email` (str): User's email address

**Returns**: Dictionary containing user information or None if not found

#### get_user_by_id(user_id)
Retrieves a user by their ID.

**Parameters**:
- `user_id` (int): User's ID

**Returns**: Dictionary containing user information or None if not found

### Document Operations

#### create_document(user_id, title, content='', doc_type='text', file_path=None, url=None)
Creates a new document.

**Parameters**:
- `user_id` (int): ID of the user who owns the document
- `title` (str): Document title
- `content` (str, optional): Document content (default: '')
- `doc_type` (str, optional): Document type (default: 'text')
- `file_path` (str, optional): Path to file if applicable
- `url` (str, optional): URL if document is a link

**Returns**: ID of the newly created document

#### get_user_documents(user_id)
Retrieves all documents for a user.

**Parameters**:
- `user_id` (int): ID of the user

**Returns**: List of dictionaries containing document information

#### get_document(document_id)
Retrieves a specific document by ID.

**Parameters**:
- `document_id` (int): Document ID

**Returns**: Dictionary containing document information or None if not found

#### update_document(document_id, title=None, content=None)
Updates a document's title and/or content.

**Parameters**:
- `document_id` (int): Document ID
- `title` (str, optional): New title
- `content` (str, optional): New content

**Returns**: None

#### delete_document(document_id, user_id)
Deletes a document.

**Parameters**:
- `document_id` (int): Document ID
- `user_id` (int): User ID (for verification)

**Returns**: None

### Chat Operations

#### save_chat_message(document_id, role, content)
Saves a chat message.

**Parameters**:
- `document_id` (int): ID of the document associated with the chat
- `role` (str): Role of the message sender ('user' or 'assistant')
- `content` (str): Message content

**Returns**: ID of the saved message

#### get_chat_history(document_id)
Retrieves chat history for a document.

**Parameters**:
- `document_id` (int): Document ID

**Returns**: List of dictionaries containing message information

### Flashcard Operations

#### save_flashcards(document_id, flashcards)
Saves flashcards for a document, replacing any existing flashcards.

**Parameters**:
- `document_id` (int): Document ID
- `flashcards` (list): List of dictionaries with 'question' and 'answer' keys

**Returns**: None

#### get_flashcards(document_id)
Retrieves flashcards for a document.

**Parameters**:
- `document_id` (int): Document ID

**Returns**: List of dictionaries containing flashcard information

### Quiz Operations

#### save_quiz(document_id, title, questions)
Saves a quiz for a document.

**Parameters**:
- `document_id` (int): Document ID
- `title` (str): Quiz title
- `questions` (list): List of dictionaries with 'question', 'options', and 'correctAnswer' keys

**Returns**: ID of the created quiz

#### get_quiz(document_id)
Retrieves the most recent quiz for a document.

**Parameters**:
- `document_id` (int): Document ID

**Returns**: Dictionary containing quiz information with questions, or None if not found

### Summary Operations

#### save_summary(document_id, content)
Saves a summary for a document, replacing any existing summary.

**Parameters**:
- `document_id` (int): Document ID
- `content` (str): Summary content

**Returns**: ID of the saved summary

#### get_summary(document_id)
Retrieves the most recent summary for a document.

**Parameters**:
- `document_id` (int): Document ID

**Returns**: Dictionary containing summary information or None if not found

### Timetable Operations

#### create_timetable(user_id, title, sessions)
Creates a new timetable for a user.

**Parameters**:
- `user_id` (int): User ID
- `title` (str): Timetable title
- `sessions` (list): List of session dictionaries with 'day', 'time', 'subject', 'topic', and 'duration' keys

**Returns**: ID of the created timetable

#### get_user_timetables(user_id)
Retrieves all timetables for a user.

**Parameters**:
- `user_id` (int): User ID

**Returns**: List of dictionaries containing timetable information with sessions

### Saved Jobs Operations

#### save_job(user_id, job_title, company, location='', job_type='', description='', url='')
Saves a job listing for a user.

**Parameters**:
- `user_id` (int): User ID
- `job_title` (str): Job title
- `company` (str): Company name
- `location` (str, optional): Job location
- `job_type` (str, optional): Type of job (full-time, part-time, etc.)
- `description` (str, optional): Job description
- `url` (str, optional): URL to job posting

**Returns**: ID of the saved job

#### get_saved_jobs(user_id)
Retrieves all saved jobs for a user.

**Parameters**:
- `user_id` (int): User ID

**Returns**: List of dictionaries containing job information

#### delete_saved_job(job_id, user_id)
Deletes a saved job.

**Parameters**:
- `job_id` (int): Job ID
- `user_id` (int): User ID (for verification)

**Returns**: None

### User Preferences Operations

#### save_user_preferences(user_id, theme='dark', preferences=None)
Saves user preferences.

**Parameters**:
- `user_id` (int): User ID
- `theme` (str, optional): Theme preference (default: 'dark')
- `preferences` (dict, optional): Additional preferences

**Returns**: None

#### get_user_preferences(user_id)
Retrieves user preferences.

**Parameters**:
- `user_id` (int): User ID

**Returns**: Dictionary containing user preferences or None if not found

## Database Initialization

The database is automatically initialized when the module is imported or when `init_db()` is called. This function:

1. Creates all required tables if they don't exist
2. Sets up foreign key constraints
3. Creates performance indexes
4. Prints a success message

## Connection Management

The database layer uses a context manager for safe connection handling:

```python
@contextmanager
def get_db():
    """Context manager for database connections"""
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        conn.close()
```

This ensures that:
- Connections are properly closed
- Transactions are committed on success
- Transactions are rolled back on error
- Row data is returned as dictionary-like objects