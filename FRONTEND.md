# Frontend Documentation

This document covers the pages and components of the StudyHub application. It is built with Next.js 15 (App Router), React 19 and Tailwind CSS, and the source files are JavaScript (`.jsx` and `.js`). The server side lives in the same app as route handlers under `app/api/`; see `API_ROUTES.md`.

## Table of Contents
1. [Overview](#overview)
2. [Project structure](#project-structure)
3. [Pages and components](#pages-and-components)
   - [Chat page](#chat-page)
   - [Document management](#document-management)
   - [Authentication pages](#authentication-pages)
   - [AI generation features](#ai-generation-features)
   - [Career Connect](#career-connect)
   - [Timetable](#timetable)
4. [UI components](#ui-components)
5. [API integration](#api-integration)
6. [State management](#state-management)
7. [Routing](#routing)

## Overview

The frontend uses these libraries:

| Library | Used for |
| --- | --- |
| Next.js 15 | App Router pages and API route handlers |
| React 19 | UI |
| Tailwind CSS | Styling |
| Radix UI | Primitives behind `components/ui/` |
| Lucide React | Icons |
| NextAuth | Google sign-in |

The app covers:
- Real-time AI chat with streaming
- Document management
- AI-powered content generation (flashcards, quizzes, summaries)
- Career job board
- Study timetable generator
- Responsive design

## Project structure

```
app/
├── api/                          # Route handlers, run as Vercel Functions
│   ├── auth/[...nextauth]/       # NextAuth (Google sign-in)
│   ├── chat/                     # Chat stream, plus history/ and save/
│   ├── documents/                # Document CRUD
│   ├── generate-flashcards/      # Flashcard generation
│   ├── generate-quiz/            # Quiz generation
│   ├── generate-summary/         # Summary generation
│   ├── generate-timetable/       # Timetable generation
│   ├── health/                   # Database and AI config check
│   ├── jobs/saved/               # Saved jobs
│   └── timetables/               # Saved timetables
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
├── ai.js                         # Model name and AI Gateway config (server only)
├── api.js                        # Browser helpers for the /api routes
├── db.js                         # Neon Postgres client, getSql() (server only)
├── http.js                       # JSON response helpers for route handlers
└── utils.js                      # General utility functions
```

## Pages and components

The main pages, grouped by feature.

### Chat page

The chat page is `app/chat/[id]/page.jsx`. A new chat starts at `/chat/new`.

**Features**:
- Real-time chat interface with AI assistant
- Streaming responses for immediate feedback
- Message history display
- Responsive design for all devices

**Functionality**:
- Sends messages to `/api/chat`
- Reads the streamed reply line by line (`0:"chunk"`) and appends each chunk
- Displays user and assistant messages in chat bubbles
- Auto-scrolls to latest message
- Shows the error from the route in the chat if a request fails

**Props**:
- `params`: Contains document ID for context-specific chat

**State**:
- `messages`: Array of chat messages
- `input`: Current input text
- `isLoading`: Loading state during API requests

### Document management

Documents are listed in the library and opened in the viewer.

#### Library page (`app/library/page.jsx`)
Displays all user documents with options to create, view, and delete.

#### Document viewer (`app/documents/[id]/page.jsx`)
Shows document content with AI generation options:
- Generate flashcards
- Generate quiz
- Generate summary
- Chat about document

#### Document creation
Documents can be created through the library page with title and content.

### Authentication pages

Email accounts are handled in the browser: sign-up and login read and write accounts in local storage, through `contexts/auth-context.jsx` and these pages. There are no register or login API routes. Google sign-in goes through NextAuth at `/api/auth/[...nextauth]`.

#### Login page (`app/login/page.jsx`)
- Email/password login against accounts in local storage
- Continue with Google
- Error handling for invalid credentials
- Redirects to homepage on successful login

#### Signup page (`app/signup/page.jsx`)
- User registration with email, name, and password
- Form validation, including password rules
- Password confirmation
- Sign up with Google
- Redirects to homepage after successful registration

#### Forgot password (`app/forgot-password/page.jsx`)
- Password reset functionality
- Email validation
- Instructions for password recovery

### AI generation features

All three are opened from the document viewer and call the `/api/generate-*` routes.

#### Flashcards generation
- Accessed through document viewer
- Generates study flashcards from document content
- Displays flashcards in interactive format

#### Quiz generation
- Multiple choice quizzes based on document content
- Immediate feedback on answers
- Score tracking

#### Summary generation
- Concise summaries of document content
- Main points and concepts from the document

### Career Connect

Job browsing and saved jobs. Saved jobs are stored through `/api/jobs/saved`.

#### Companies page (`app/career-connect/companies/page.jsx`)
- List of companies with job opportunities
- Search and filter functionality
- Company details and open positions

#### Jobs page (`app/career-connect/jobs/page.jsx`)
- Job listings with details
- Save job functionality
- Apply options

#### Profile page (`app/career-connect/profile/page.jsx`)
- User profile management
- Saved jobs tracking
- Application history

### Timetable

Timetables are generated with `/api/generate-timetable` and saved with `/api/timetables`.

#### Timetable page (`app/timetable/page.jsx`)
- Study timetable creation
- AI-powered timetable generation
- Subject and time slot management

#### Timetable view (`app/timetable/view/page.jsx`)
- Visual timetable display
- Weekly schedule view
- Session details

## UI components

Shared components live in `components/`.

### Reusable components (`components/ui/`)
- Button: Styled buttons with variants
- Input: Form input fields
- Card: Content containers
- Dialog: Modal dialogs
- Toast: Notification messages
- And many more Radix UI based components

### Custom components
- PDF Viewer: Document viewing component
- Sidebar: Navigation menu
- Theme Provider: Dark/light mode support
- Session Provider: Authentication state management

## API integration

Pages call the app's own route handlers on the same origin, under `/api`. Those handlers do the work themselves: they query Neon Postgres and call models through Vercel AI Gateway. There is no other server to configure or start.

### Route handlers
Located in `app/api/`. The main ones the pages use:
- `/api/chat` streams chat replies
- `/api/documents` lists, creates, reads, updates and deletes documents
- `/api/generate-*` generates flashcards, quizzes, summaries and timetables
- `/api/timetables` and `/api/jobs/saved` store timetables and saved jobs

The full list with request and response shapes is in `API_ROUTES.md`.

### API client (`lib/api.js`)
Browser helpers that call `/api` and throw when a response is not OK. Some pages call `fetch("/api/...")` directly instead.

### Limits
Requests to Vercel Functions are capped at 4.5 MB. PDFs and images are sent as base64 in the JSON body, so large files fail to upload. The routes trust the `user_id` the page sends; there is no server-side session check.

## State management

There is no global store. State lives in React context, component state and the URL.

### React context
- Auth Context (`contexts/auth-context.jsx`): Manages user authentication state
- Theme Context: Manages dark/light mode preferences

### Component state
- Local state using React `useState` hook
- Form state with React Hook Form
- Loading states for API requests

### URL state
- Dynamic routes for document viewing
- Query parameters for filtering and pagination

## Routing

The app uses file-based routing in the Next.js App Router.

### App Router structure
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

### Dynamic routes
- `[id]`: Document or chat IDs
- `[...nextauth]`: NextAuth.js callback routes

### Protected routes
Authentication is required for most pages except:
- Login
- Signup
- Forgot password
- Homepage (limited access)

### Navigation
- Sidebar navigation for main features
- Breadcrumb navigation for document paths
- Back buttons for contextual navigation