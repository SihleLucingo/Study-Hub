# Study Hub - AI Learning Assistant

Study Hub is a comprehensive AI-powered learning platform designed to help students study more efficiently through personalized study materials generation, interactive quizzes, flashcards, and career development tools.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Configuration](#configuration)
- [Development](#development)

## Overview

Study Hub leverages AI (OpenRouter) to transform various learning materials into interactive study content. Users can create documents, chat with an AI assistant, and generate custom study materials including summaries, quizzes, flashcards, and more. The platform also includes career development tools, a personal library, and scheduling features.

### Key Benefits

- **Time-saving**: Generate study materials instantly from any source
- **AI-powered**: Uses OpenRouter for cloud-based AI processing
- **Interactive learning**: Quizzes, flashcards, and practice tests
- **Career integration**: Career path guidance and job opportunities
- **Personalized scheduling**: Built-in timetable management
- **Privacy-focused**: Local data storage with SQLite database

## Features

### Core Features

1. **Document Processing**
   - Create and manage text documents
   - AI-generated summaries
   - Automatic quiz generation
   - Flashcard creation from content
   - Chat about document content

2. **Study Tools**
   - Interactive quizzes with instant feedback
   - Flashcard system for spaced repetition
   - Practice tests
   - Custom timetable creation

3. **Library Management**
   - Save and organize study materials
   - Track learning progress
   - Access historical documents

4. **Career Development**
   - Career path exploration
   - Job opportunity matching
   - Company information database
   - Personal profile management

5. **User Management**
   - User authentication (signup/login)
   - Password recovery
   - Profile management

### AI Chat Assistant
- Real-time conversational AI
- Streaming responses for immediate feedback
- Context-aware conversations based on documents
- History tracking

## Tech Stack

### Frontend
- **Framework**: Next.js 15.5.4 (App Router)
- **UI Components**: Radix UI (shadcn/ui)
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Form Handling**: React Hook Form + Zod
- **State Management**: React Context (Auth)
- **Charts**: Recharts
- **AI Integration**: Vercel AI SDK

### Backend
- **Framework**: Flask 3.0
- **Database**: SQLite
- **AI**: OpenRouter API (Cloud-based LLM)
- **API**: RESTful endpoints with Flask
- **Authentication**: Custom email/password implementation
- **Real-time Communication**: Streaming responses

### Development Tools
- **Languages**: TypeScript (Frontend), Python (Backend)
- **Package Manager**: pnpm (Frontend), pip (Backend)
- **Build Tool**: Next.js build system
- **Deployment**: Vercel-ready (Frontend), Standalone (Backend)
- **Analytics**: Vercel Analytics

### Key Dependencies

**Frontend**:
- `ai`: AI SDK for streaming integration
- `next-auth`: Authentication handling
- `react-hook-form`: Form state management
- `recharts`: Data visualization
- `zod`: Runtime type validation
- `date-fns`: Date manipulation
- `lucide-react`: Icon library

**Backend**:
- `Flask`: Web framework
- `requests`: HTTP client for API calls
- `flask-cors`: Cross-origin resource sharing
- `gunicorn`: WSGI HTTP Server

## Project Structure

```
study-hub/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/       # Authentication callbacks
│   │   ├── chat/                     # Chat streaming endpoint
│   │   ├── documents/                # Document management APIs
│   │   ├── generate-flashcards/      # Flashcard generation
│   │   ├── generate-quiz/            # Quiz generation
│   │   └── generate-summary/         # Document summarization
│   ├── career-connect/               # Career development feature
│   │   ├── companies/page.jsx        # Company directory
│   │   ├── jobs/page.jsx             # Job listings
│   │   ├── profile/page.jsx          # User career profile
│   │   └── page.jsx                  # Career hub main page
│   ├── chat/                         # Chat interface
│   │   ├── [id]/page.jsx             # Document-specific chat
│   │   └── new/page.jsx              # New chat interface
│   ├── documents/[id]/page.jsx       # Document viewer & study tools
│   ├── forgot-password/page.jsx      # Password recovery
│   ├── how-to-use/page.jsx           # User guide
│   ├── library/page.jsx              # Saved materials library
│   ├── login/page.jsx                # Login page
│   ├── practice-tests/page.jsx       # Practice test interface
│   ├── signup/page.jsx               # Registration page
│   ├── test-chat/page.jsx            # Chat testing
│   ├── timetable/                    # Schedule management
│   │   ├── view/page.jsx             # Timetable viewer
│   │   └── page.jsx                  # Timetable creator
│   ├── layout.jsx                    # Root layout with sidebar
│   └── page.jsx                      # Home/landing page
├── backend/
│   ├── app.py                        # Flask application
│   ├── database.py                   # Database layer
│   ├── init_db.py                    # Database initialization
│   ├── requirements.txt              # Python dependencies
│   └── run.sh                        # Startup script
├── components/
│   ├── ui/                           # shadcn/ui components
│   ├── sidebar.jsx                   # Navigation sidebar
│   ├── theme-provider.jsx            # Theme management
│   └── (other components)
├── contexts/
│   └── auth-context.jsx              # Authentication context
├── hooks/
│   ├── use-mobile.js                 # Mobile detection
│   └── use-toast.js                  # Toast notifications
├── lib/
│   ├── api.js                        # API client utilities
│   └── utils.js                      # Utility functions
└── package.json                      # Frontend dependencies
```

## Getting Started

### Prerequisites

- Node.js 18+ or higher
- Python 3.8+ or higher
- pnpm package manager
- SQLite (usually included with Python)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd study-hub
   ```

2. **Install frontend dependencies**
   ```bash
   pnpm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   python init_db.py
   cd ..
   ```

4. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   # OpenRouter Configuration
   OPENROUTER_API_KEY=your-openrouter-api-key
   
   # Backend API URL
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

5. **Run the development servers**

   Start the backend server (in the backend directory):
   ```bash
   # Windows
   START.bat
   
   # Unix-like systems
   ./backend/run.sh
   ```

   Start the frontend development server (in the root directory):
   ```bash
   pnpm dev
   ```

6. **Access the application**
   Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

Frontend:
```bash
pnpm run build
pnpm start
```

Backend:
```bash
# In backend directory
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

## API Documentation

### Endpoints

#### 1. Chat API
**Endpoint**: `POST /api/chat`

Generate real-time chat responses with streaming.

**Request**
```typescript
{
  messages: Array<{
    role: "user" | "assistant"
    content: string
  }>
}
```

**Response**: Server-sent event stream with text chunks

**Example**
```javascript
const response = await fetch('/api/chat', {
  method: 'POST',
  body: JSON.stringify({
    messages: [{ role: 'user', content: 'Explain photosynthesis' }]
  })
})
```

#### 2. Generate Quiz
**Endpoint**: `POST /api/generate-quiz`

Generate multiple-choice quiz questions from document content.

**Request**
```typescript
{
  documentId: number      // Document ID
  documentTitle: string   // Document title
  documentContent: string // Document content
}
```

**Response**
```typescript
{
  questions: Array<{
    question: string
    options: string[]
    correctAnswer: number
  }>
}
```

#### 3. Generate Flashcards
**Endpoint**: `POST /api/generate-flashcards`

Create flashcard pairs for spaced repetition learning.

**Request**
```typescript
{
  documentId: number      // Document ID
  documentTitle: string   // Document title
  documentContent: string // Document content
}
```

**Response**
```typescript
{
  flashcards: Array<{
    question: string
    answer: string
  }>
}
```

#### 4. Generate Summary
**Endpoint**: `POST /api/generate-summary`

Generate a concise summary of the provided document content.

**Request**
```typescript
{
  documentId: number      // Document ID
  documentTitle: string   // Document title
  documentContent: string // Document content
}
```

**Response**
```typescript
{
  summary: string
}
```

#### 5. Document Management
**Endpoints**:
- `GET /api/documents?user_id={id}` - Get all documents for a user
- `POST /api/documents` - Create a new document
- `GET /api/documents/{id}` - Get a specific document
- `PUT /api/documents/{id}` - Update a document
- `DELETE /api/documents/{id}?user_id={id}` - Delete a document

#### 6. User Management
**Endpoints**:
- `POST /api/users/register` - Register a new user
- `POST /api/users/login` - Authenticate a user

#### 7. Timetable Management
**Endpoints**:
- `GET /api/timetables?user_id={id}` - Get all timetables for a user
- `POST /api/timetables` - Create a new timetable

#### 8. Career Connect
**Endpoints**:
- `GET /api/jobs/saved?user_id={id}` - Get saved jobs for a user
- `POST /api/jobs/saved` - Save a job
- `DELETE /api/jobs/saved/{id}?user_id={id}` - Delete a saved job

## Configuration

### Environment Variables

**Frontend** (`.env.local`):
| Variable | Description | Default |
|----------|-------------|---------|
| `OPENROUTER_API_KEY` | OpenRouter API key | Required |
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:5000/api` |

**Backend** (`.env`):
| Variable | Description | Default |
|----------|-------------|---------|
| `OPENROUTER_API_KEY` | OpenRouter API key | Required |
| `OPENROUTER_MODEL` | OpenRouter model to use | `google/gemini-2.0-flash-exp:free` |
| `PORT` | Server port | `5000` |
| `FLASK_ENV` | Environment mode | `development` |

### Design System

The application uses a CSS custom properties system for consistent theming:

**Key Colors**
- **Primary**: `--primary` - Main brand color
- **Background**: `--background` - Page background
- **Foreground**: `--foreground` - Text color
- **Border**: `--border` - Border color
- **Card**: `--card` - Card container color

**Dark Mode**
Dark mode is automatically applied when the `.dark` class is added to the `html` element. All colors are designed with proper contrast for accessibility.

## Development

### Scripts

Frontend:
- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Run production server
- `pnpm lint` - Run ESLint

Backend:
- `python app.py` - Start development server
- `./run.sh` - Start server (Unix)
- `run.bat` - Start server (Windows)

### Code Organization

- **Pages**: User-facing routes in `/app`
- **API Routes**: Server endpoints in `/app/api`
- **Components**: Reusable UI components in `/components`
- **Contexts**: React Context providers in `/contexts`
- **Hooks**: Custom React hooks in `/hooks`
- **Utils**: Utility functions in `/lib`
- **Backend**: Flask application in `/backend`

### Best Practices

1. Use TypeScript for type safety
2. Follow the existing component structure
3. Use Tailwind CSS for styling
4. Create reusable components in `/components`
5. Use React Context for global state
6. Implement proper error handling in API routes
7. Add loading states for async operations

### Adding New Pages

1. Create a new directory in `/app`
2. Add `page.jsx` file
3. Import necessary components
4. Follow the existing layout pattern

### Adding New API Endpoints

1. Create a directory in `/app/api`
2. Add `route.js` file with your handler
3. Use OpenRouter for AI features
4. Implement proper error handling
5. Return JSON responses

## Future Enhancements

- Enhanced analytics and progress tracking
- Advanced collaboration features
- Mobile app versions
- Integration with external learning platforms
- Additional AI models and providers
- Community features and content sharing

## License

Private - All rights reserved

## Support

For issues, questions, or suggestions, please open an issue in the repository.