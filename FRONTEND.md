# Frontend Documentation

This document provides detailed documentation for the frontend components of the StudyHub application. The frontend is built with Next.js 15, React 19, TypeScript, and Tailwind CSS.

## Table of Contents
1. [Overview](#overview)
2. [Project Structure](#project-structure)
3. [Key Pages and Components](#key-pages-and-components)
   - [Chat Page](#chat-page)
   - [Document Management](#document-management)
   - [Authentication Pages](#authentication-pages)
   - [AI Generation Features](#ai-generation-features)
   - [Career Connect](#career-connect)
   - [Timetable](#timetable)
4. [UI Components](#ui-components)
5. [API Integration](#api-integration)
6. [State Management](#state-management)
7. [Routing](#routing)

## Overview

The StudyHub frontend is a modern web application built with:
- **Next.js 15**: React framework with App Router
- **React 19**: UI library
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling
- **Radix UI**: Accessible UI components
- **Lucide React**: Icons
- **React Hook Form + Zod**: Form validation

Key features:
- Real-time AI chat with streaming
- Document management
- AI-powered content generation (flashcards, quizzes, summaries)
- Career job board
- Study timetable generator
- Responsive design

## Project Structure

```
app/
├── api/                          # Next.js API routes (proxies to Flask backend)
│   ├── auth/[...nextauth]/       # Authentication callbacks
│   ├── chat/                     # Chat API endpoint
│   ├── documents/                # Document management APIs
│   ├── generate-flashcards/      # Flashcard generation
│   ├── generate-quiz/            # Quiz generation
│   └── generate-summary/         # Summary generation
├── career-connect/               # Career Connect feature
├── chat/                         # Chat interface
├── documents/[id]/               # Document viewer
├── forgot-password/              # Password reset
├── how-to-use/                   # User guide
├── library/                      # Document library
├── login/                        # Login page
├── practice-tests/               # Practice tests
├── signup/                       # Signup page
├── test-chat/                    # Chat testing
├── timetable/                    # Timetable feature
├── layout.jsx                    # Root layout
└── page.jsx                      # Homepage
components/
├── ui/                           # Reusable UI components
├── pdf-viewer.jsx                # PDF viewer component
├── session-provider.jsx          # Auth session provider
├── sidebar.jsx                   # Navigation sidebar
├── theme-provider.jsx            # Theme provider
└── theme-toggle.jsx              # Theme toggle button
contexts/
└── auth-context.jsx              # Authentication context
hooks/
├── use-mobile.js                 # Mobile detection hook
└── use-toast.js                  # Toast notification hook
lib/
├── api.js                        # API client utilities
└── utils.js                      # General utility functions
```

## Key Pages and Components

### Chat Page

#### File: `app/chat/[id]/page.jsx`

**Features**:
- Real-time chat interface with AI assistant
- Streaming responses for immediate feedback
- Message history display
- Responsive design for all devices

**Functionality**:
- Sends messages to `/api/chat` endpoint
- Handles streaming responses from backend
- Displays user and assistant messages in chat bubbles
- Auto-scrolls to latest message
- Error handling for backend connectivity issues

**Props**:
- `params`: Contains document ID for context-specific chat

**State**:
- `messages`: Array of chat messages
- `input`: Current input text
- `isLoading`: Loading state during API requests

### Document Management

#### Library Page (`app/library/page.jsx`)
Displays all user documents with options to create, view, and delete.

#### Document Viewer (`app/documents/[id]/page.jsx`)
Shows document content with AI generation options:
- Generate flashcards
- Generate quiz
- Generate summary
- Chat about document

#### Document Creation
Documents can be created through the library page with title and content.

### Authentication Pages

#### Login Page (`app/login/page.jsx`)
- Email/password authentication
- Form validation with Zod
- Error handling for invalid credentials
- Redirects to homepage on successful login

#### Signup Page (`app/signup/page.jsx`)
- User registration with email, name, and password
- Form validation
- Password confirmation
- Redirects to login after successful registration

#### Forgot Password (`app/forgot-password/page.jsx`)
- Password reset functionality
- Email validation
- Instructions for password recovery

### AI Generation Features

#### Flashcards Generation
- Accessed through document viewer
- Generates study flashcards from document content
- Displays flashcards in interactive format

#### Quiz Generation
- Multiple choice quizzes based on document content
- Immediate feedback on answers
- Score tracking

#### Summary Generation
- Concise summaries of document content
- Key points and main concepts highlighting

### Career Connect

#### Companies Page (`app/career-connect/companies/page.jsx`)
- List of companies with job opportunities
- Search and filter functionality
- Company details and open positions

#### Jobs Page (`app/career-connect/jobs/page.jsx`)
- Job listings with details
- Save job functionality
- Apply options

#### Profile Page (`app/career-connect/profile/page.jsx`)
- User profile management
- Saved jobs tracking
- Application history

### Timetable

#### Timetable Page (`app/timetable/page.jsx`)
- Study timetable creation
- AI-powered timetable generation
- Subject and time slot management

#### Timetable View (`app/timetable/view/page.jsx`)
- Visual timetable display
- Weekly schedule view
- Session details

## UI Components

### Reusable Components (`components/ui/`)
- Button: Styled buttons with variants
- Input: Form input fields
- Card: Content containers
- Dialog: Modal dialogs
- Toast: Notification messages
- And many more Radix UI based components

### Custom Components
- PDF Viewer: Document viewing component
- Sidebar: Navigation menu
- Theme Provider: Dark/light mode support
- Session Provider: Authentication state management

## API Integration

The frontend communicates with the backend through two layers:

### Next.js API Routes (Proxy Layer)
Located in `app/api/`, these routes forward requests to the Flask backend:
- `/api/chat` - Chat functionality
- `/api/documents` - Document management
- `/api/generate-*` - AI content generation

### Direct Backend Communication
Some features communicate directly with the Flask backend for specific functionality.

### API Client (`lib/api.js`)
Utility functions for common API operations:
- Error handling
- Request/response formatting
- Authentication token management

## State Management

### React Context
- Auth Context (`contexts/auth-context.jsx`): Manages user authentication state
- Theme Context: Manages dark/light mode preferences

### Component State
- Local state using React `useState` hook
- Form state with React Hook Form
- Loading states for API requests

### URL State
- Dynamic routes for document viewing
- Query parameters for filtering and pagination

## Routing

### App Router Structure
The application uses Next.js App Router with the following structure:

```
/                          # Homepage
/chat/[id]                 # Chat interface
/documents/[id]            # Document viewer
/library                   # Document library
/login                     # Login page
/signup                    # Signup page
/forgot-password           # Password reset
/how-to-use                # User guide
/practice-tests            # Practice tests
/timetable                 # Timetable creation
/timetable/view            # Timetable view
/career-connect            # Career Connect dashboard
/career-connect/companies  # Companies listing
/career-connect/jobs       # Job listings
/career-connect/profile    # User profile
/test-chat                 # Chat testing
```

### Dynamic Routes
- `[id]`: Document or chat IDs
- `[...nextauth]`: NextAuth.js callback routes

### Protected Routes
Authentication is required for most pages except:
- Login
- Signup
- Forgot password
- Homepage (limited access)

### Navigation
- Sidebar navigation for main features
- Breadcrumb navigation for document paths
- Back buttons for contextual navigation