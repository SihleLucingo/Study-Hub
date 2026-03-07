import sqlite3
import json
from datetime import datetime
from contextlib import contextmanager

DATABASE_PATH = 'study_hub.db'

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

def init_db():
    """Initialize database with all required tables"""
    with get_db() as conn:
        cursor = conn.cursor()
        
        # Users table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                full_name TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Documents table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS documents (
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
        ''')
        
        # Chat messages table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS chat_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                document_id INTEGER NOT NULL,
                role TEXT NOT NULL,
                content TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
            )
        ''')
        
        # Flashcards table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS flashcards (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                document_id INTEGER NOT NULL,
                question TEXT NOT NULL,
                answer TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
            )
        ''')
        
        # Quizzes table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS quizzes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                document_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
            )
        ''')
        
        # Quiz questions table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS quiz_questions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                quiz_id INTEGER NOT NULL,
                question TEXT NOT NULL,
                options TEXT NOT NULL,
                correct_answer INTEGER NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
            )
        ''')
        
        # Summaries table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS summaries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                document_id INTEGER NOT NULL,
                content TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
            )
        ''')
        
        # Timetables table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS timetables (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        ''')
        
        # Timetable sessions table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS timetable_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timetable_id INTEGER NOT NULL,
                day TEXT NOT NULL,
                time TEXT NOT NULL,
                subject TEXT NOT NULL,
                topic TEXT,
                duration INTEGER,
                FOREIGN KEY (timetable_id) REFERENCES timetables(id) ON DELETE CASCADE
            )
        ''')
        
        # Saved jobs table (Career Connect)
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS saved_jobs (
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
        ''')
        
        # User preferences table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS user_preferences (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER UNIQUE NOT NULL,
                theme TEXT DEFAULT 'dark',
                preferences TEXT,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        ''')
        
        # Create indexes for better performance
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents(user_id)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_chat_messages_document_id ON chat_messages(document_id)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_flashcards_document_id ON flashcards(document_id)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_quizzes_document_id ON quizzes(document_id)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_timetables_user_id ON timetables(user_id)')
        cursor.execute('CREATE INDEX IF NOT EXISTS idx_saved_jobs_user_id ON saved_jobs(user_id)')
        
        print("✅ Database initialized successfully!")

# User operations
def create_user(email, full_name, password_hash):
    """Create a new user"""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO users (email, full_name, password_hash) VALUES (?, ?, ?)',
            (email, full_name, password_hash)
        )
        return cursor.lastrowid

def get_user_by_email(email):
    """Get user by email"""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM users WHERE email = ?', (email,))
        return dict(cursor.fetchone()) if cursor.fetchone() else None

def get_user_by_id(user_id):
    """Get user by ID"""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,))
        row = cursor.fetchone()
        return dict(row) if row else None

# Document operations
def create_document(user_id, title, content='', doc_type='text', file_path=None, url=None):
    """Create a new document"""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO documents (user_id, title, content, type, file_path, url) VALUES (?, ?, ?, ?, ?, ?)',
            (user_id, title, content, doc_type, file_path, url)
        )
        return cursor.lastrowid

def get_user_documents(user_id):
    """Get all documents for a user"""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM documents WHERE user_id = ? ORDER BY updated_at DESC', (user_id,))
        return [dict(row) for row in cursor.fetchall()]

def get_document(document_id):
    """Get a specific document"""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM documents WHERE id = ?', (document_id,))
        row = cursor.fetchone()
        return dict(row) if row else None

def update_document(document_id, title=None, content=None):
    """Update a document"""
    with get_db() as conn:
        cursor = conn.cursor()
        if title and content:
            cursor.execute(
                'UPDATE documents SET title = ?, content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                (title, content, document_id)
            )
        elif title:
            cursor.execute(
                'UPDATE documents SET title = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                (title, document_id)
            )
        elif content:
            cursor.execute(
                'UPDATE documents SET content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                (content, document_id)
            )

def delete_document(document_id, user_id):
    """Delete a document"""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('DELETE FROM documents WHERE id = ? AND user_id = ?', (document_id, user_id))

# Chat message operations
def save_chat_message(document_id, role, content):
    """Save a chat message"""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO chat_messages (document_id, role, content) VALUES (?, ?, ?)',
            (document_id, role, content)
        )
        return cursor.lastrowid

def get_chat_history(document_id):
    """Get chat history for a document"""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM chat_messages WHERE document_id = ? ORDER BY created_at ASC', (document_id,))
        return [dict(row) for row in cursor.fetchall()]

# Flashcard operations
def save_flashcards(document_id, flashcards):
    """Save flashcards for a document"""
    with get_db() as conn:
        cursor = conn.cursor()
        # Delete existing flashcards
        cursor.execute('DELETE FROM flashcards WHERE document_id = ?', (document_id,))
        # Insert new flashcards
        for card in flashcards:
            cursor.execute(
                'INSERT INTO flashcards (document_id, question, answer) VALUES (?, ?, ?)',
                (document_id, card['question'], card['answer'])
            )

def get_flashcards(document_id):
    """Get flashcards for a document"""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM flashcards WHERE document_id = ?', (document_id,))
        return [dict(row) for row in cursor.fetchall()]

# Quiz operations
def save_quiz(document_id, title, questions):
    """Save a quiz for a document"""
    with get_db() as conn:
        cursor = conn.cursor()
        # Create quiz
        cursor.execute('INSERT INTO quizzes (document_id, title) VALUES (?, ?)', (document_id, title))
        quiz_id = cursor.lastrowid
        # Insert questions
        for q in questions:
            cursor.execute(
                'INSERT INTO quiz_questions (quiz_id, question, options, correct_answer) VALUES (?, ?, ?, ?)',
                (quiz_id, q['question'], json.dumps(q['options']), q['correctAnswer'])
            )
        return quiz_id

def get_quiz(document_id):
    """Get quiz for a document"""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM quizzes WHERE document_id = ? ORDER BY created_at DESC LIMIT 1', (document_id,))
        quiz = cursor.fetchone()
        if not quiz:
            return None
        
        quiz_dict = dict(quiz)
        cursor.execute('SELECT * FROM quiz_questions WHERE quiz_id = ?', (quiz_dict['id'],))
        questions = []
        for row in cursor.fetchall():
            q = dict(row)
            q['options'] = json.loads(q['options'])
            questions.append(q)
        
        quiz_dict['questions'] = questions
        return quiz_dict

# Summary operations
def save_summary(document_id, content):
    """Save a summary for a document"""
    with get_db() as conn:
        cursor = conn.cursor()
        # Delete existing summary
        cursor.execute('DELETE FROM summaries WHERE document_id = ?', (document_id,))
        # Insert new summary
        cursor.execute('INSERT INTO summaries (document_id, content) VALUES (?, ?)', (document_id, content))
        return cursor.lastrowid

def get_summary(document_id):
    """Get summary for a document"""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM summaries WHERE document_id = ? ORDER BY created_at DESC LIMIT 1', (document_id,))
        row = cursor.fetchone()
        return dict(row) if row else None

# Timetable operations
def create_timetable(user_id, title, sessions):
    """Create a new timetable"""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('INSERT INTO timetables (user_id, title) VALUES (?, ?)', (user_id, title))
        timetable_id = cursor.lastrowid
        
        for session in sessions:
            cursor.execute(
                'INSERT INTO timetable_sessions (timetable_id, day, time, subject, topic, duration) VALUES (?, ?, ?, ?, ?, ?)',
                (timetable_id, session['day'], session['time'], session['subject'], session.get('topic'), session.get('duration'))
            )
        return timetable_id

def get_user_timetables(user_id):
    """Get all timetables for a user"""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM timetables WHERE user_id = ? ORDER BY updated_at DESC', (user_id,))
        timetables = []
        for row in cursor.fetchall():
            tt = dict(row)
            cursor.execute('SELECT * FROM timetable_sessions WHERE timetable_id = ?', (tt['id'],))
            tt['sessions'] = [dict(s) for s in cursor.fetchall()]
            timetables.append(tt)
        return timetables

# Saved jobs operations
def save_job(user_id, job_title, company, location='', job_type='', description='', url=''):
    """Save a job for a user"""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO saved_jobs (user_id, job_title, company, location, job_type, description, url) VALUES (?, ?, ?, ?, ?, ?, ?)',
            (user_id, job_title, company, location, job_type, description, url)
        )
        return cursor.lastrowid

def get_saved_jobs(user_id):
    """Get all saved jobs for a user"""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM saved_jobs WHERE user_id = ? ORDER BY saved_at DESC', (user_id,))
        return [dict(row) for row in cursor.fetchall()]

def delete_saved_job(job_id, user_id):
    """Delete a saved job"""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('DELETE FROM saved_jobs WHERE id = ? AND user_id = ?', (job_id, user_id))

# User preferences operations
def save_user_preferences(user_id, theme='dark', preferences=None):
    """Save user preferences"""
    with get_db() as conn:
        cursor = conn.cursor()
        prefs_json = json.dumps(preferences) if preferences else '{}'
        cursor.execute(
            'INSERT OR REPLACE INTO user_preferences (user_id, theme, preferences) VALUES (?, ?, ?)',
            (user_id, theme, prefs_json)
        )

def get_user_preferences(user_id):
    """Get user preferences"""
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM user_preferences WHERE user_id = ?', (user_id,))
        row = cursor.fetchone()
        if row:
            prefs = dict(row)
            prefs['preferences'] = json.loads(prefs['preferences']) if prefs['preferences'] else {}
            return prefs
        return None

if __name__ == '__main__':
    init_db()
