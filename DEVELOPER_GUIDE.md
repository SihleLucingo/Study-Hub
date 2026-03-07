# StudyHub Developer Guide

## Table of Contents
1. [Introduction](#introduction)
2. [Project Overview](#project-overview)
3. [Technology Stack](#technology-stack)
4. [Project Structure](#project-structure)
5. [Development Environment Setup](#development-environment-setup)
6. [Frontend Development](#frontend-development)
7. [Backend Development](#backend-development)
8. [Database Schema](#database-schema)
9. [API Documentation](#api-documentation)
10. [Testing](#testing)
11. [Deployment](#deployment)
12. [Contributing Guidelines](#contributing-guidelines)

## Introduction

This guide is intended for developers who want to contribute to the StudyHub project. It provides detailed information about the project structure, development setup, coding standards, and contribution process.

## Project Overview

StudyHub is a comprehensive AI-powered educational platform built with a Next.js frontend and Flask backend. The application helps students organize study materials, generate learning content using AI, and manage academic progress.

Key features include:
- AI chat assistant with real-time streaming responses
- Document management system
- AI-generated flashcards, quizzes, and summaries
- Study timetable planner
- Career job tracking

## Technology Stack

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript/JavaScript (React 19)
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI primitives
- **State Management**: React Context API
- **Forms**: React Hook Form with Zod validation
- **AI Integration**: Vercel AI SDK

### Backend
- **Framework**: Flask
- **Database**: SQLite
- **AI Integration**: OpenRouter API
- **Authentication**: Custom implementation

### Development Tools
- **Package Manager**: pnpm
- **Build Tool**: Next.js build system
- **Environment**: Python virtual environment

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

## Development Environment Setup

### Prerequisites
- Node.js 18+
- Python 3.8+
- pnpm
- SQLite (usually included with Python)

### Frontend Setup
1. Clone the repository
2. Navigate to the project root directory
3. Install dependencies:
   ```bash
   pnpm install
   ```

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Initialize the database:
   ```bash
   python init_db.py
   ```

### Environment Configuration
Create `.env.local` in the project root:
```env
OPENROUTER_API_KEY=your-openrouter-api-key
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Running the Development Servers

1. **Start Backend Server**:
   ```bash
   # Windows
   START.bat
   
   # Unix-like systems
   ./backend/run.sh
   ```

2. **Start Frontend Development Server**:
   ```bash
   pnpm dev
   ```

3. **Access Application**:
   Open `http://localhost:3000` in your browser

## Frontend Development

### Component Structure
The frontend follows a component-based architecture with:
- **Pages**: Located in the `app/` directory
- **Reusable Components**: Located in the `components/` directory
- **Context Providers**: Located in the `contexts/` directory
- **Custom Hooks**: Located in the `hooks/` directory
- **Utility Functions**: Located in the `lib/` directory

### Creating New Components
1. Create a new file in the `components/` directory
2. Use PascalCase for component names
3. Export the component as a default export
4. Use TypeScript interfaces for props
5. Follow existing styling patterns with Tailwind CSS

Example:
```jsx
import { Button } from "@/components/ui/button"

interface Props {
  title: string
  onClick: () => void
}

export function MyComponent({ title, onClick }: Props) {
  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold">{title}</h2>
      <Button onClick={onClick}>Click me</Button>
    </div>
  )
}
```

### State Management
The application uses React Context API for state management:
- **Auth Context**: Manages user authentication state
- **Theme Context**: Manages dark/light mode preferences

### API Integration
Frontend communicates with the backend through:
1. **Next.js API Routes**: Proxy endpoints in `app/api/`
2. **Direct Backend Calls**: For specific functionality

API utility functions are located in `lib/api.js`.

### Routing
The application uses Next.js App Router with file-based routing:
- Pages are created as `.jsx` files in the `app/` directory
- Dynamic routes use bracket notation (e.g., `[id]`)
- Route parameters are accessed through the `params` prop

## Backend Development

### Flask Application Structure
The backend is a Flask application with:
- **Main Application**: `backend/app.py`
- **Database Layer**: `backend/database.py`
- **API Endpoints**: Defined in `app.py`

### Adding New API Endpoints
1. Add the endpoint function in `backend/app.py`
2. Use appropriate HTTP methods (GET, POST, PUT, DELETE)
3. Implement proper error handling
4. Return JSON responses with appropriate status codes
5. Add database operations in `database.py` if needed

Example:
```python
@app.route('/api/my-endpoint', methods=['POST'])
def my_endpoint():
    try:
        data = request.get_json()
        # Process data
        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
```

### Database Operations
Database operations are implemented in `backend/database.py`:
1. Use the `get_db()` context manager for database connections
2. Implement CRUD operations as functions
3. Handle transactions properly with commit/rollback
4. Return data as dictionaries for consistency

### AI Integration
AI features are implemented using the OpenRouter API:
1. Use the `call_openrouter()` helper function
2. Implement proper error handling for API failures
3. Cache results in the database when appropriate
4. Stream responses for chat functionality

## Database Schema

### Key Tables
1. **Users**: User account information
2. **Documents**: Study documents
3. **Chat Messages**: Chat conversation history
4. **Flashcards**: AI-generated study cards
5. **Quizzes**: Multiple-choice assessments
6. **Summaries**: Document summaries
7. **Timetables**: Study schedules
8. **Saved Jobs**: Career job listings

### Database Functions
All database operations are implemented as functions in `backend/database.py`:
- Use parameterized queries to prevent SQL injection
- Implement proper error handling
- Return consistent data structures
- Use foreign key constraints for data integrity

## API Documentation

### Authentication Endpoints
- `POST /api/users/register`: Register new users
- `POST /api/users/login`: Authenticate users

### Document Management Endpoints
- `GET /api/documents`: Retrieve user documents
- `POST /api/documents`: Create new documents
- `GET /api/documents/<id>`: Retrieve specific document
- `PUT /api/documents/<id>`: Update document
- `DELETE /api/documents/<id>`: Delete document

### Chat Endpoints
- `POST /api/chat`: Chat with AI assistant
- `GET /api/chat/history/<document_id>`: Get chat history
- `POST /api/chat/save`: Save chat messages

### AI Generation Endpoints
- `POST /api/generate-flashcards`: Generate flashcards
- `POST /api/generate-quiz`: Generate quizzes
- `POST /api/generate-summary`: Generate summaries
- `POST /api/generate-timetable`: Generate timetables

### Timetable Endpoints
- `GET /api/timetables`: Retrieve user timetables
- `POST /api/timetables`: Create new timetables

### Career Connect Endpoints
- `GET /api/jobs/saved`: Retrieve saved jobs
- `POST /api/jobs/saved`: Save jobs
- `DELETE /api/jobs/saved/<id>`: Delete saved jobs

## Testing

### Frontend Testing
1. Use Jest for unit testing
2. Test React components with React Testing Library
3. Mock API calls for component testing
4. Test user interactions and state changes

### Backend Testing
1. Use pytest for unit testing
2. Test API endpoints with various input scenarios
3. Test database operations
4. Test error handling and edge cases

### Test Commands
```bash
# Frontend tests
pnpm test

# Backend tests
cd backend
python -m pytest
```

### Writing Tests
1. Place test files next to the code they're testing
2. Use descriptive test names
3. Test both success and failure cases
4. Mock external dependencies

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

## Contributing Guidelines

### Code Style
1. **Frontend**: Follow TypeScript and React best practices
2. **Backend**: Follow Python PEP 8 style guide
3. **Naming**: Use descriptive variable and function names
4. **Comments**: Add comments for complex logic

### Git Workflow
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write tests if applicable
5. Commit your changes with descriptive messages
6. Push to your fork
7. Create a pull request

### Pull Request Process
1. Ensure your code follows the style guide
2. Write clear, descriptive commit messages
3. Include tests for new functionality
4. Update documentation if needed
5. Request review from maintainers

### Issue Reporting
1. Check existing issues before creating a new one
2. Use descriptive titles
3. Include steps to reproduce
4. Provide environment information
5. Attach relevant screenshots or logs

### Code Review Process
1. All pull requests must be reviewed
2. Address all review comments
3. Maintain code quality standards
4. Ensure tests pass before merging

Thank you for contributing to StudyHub!