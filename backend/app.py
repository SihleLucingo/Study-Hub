from flask import Flask, request, jsonify, Response, stream_with_context
from flask_cors import CORS
import requests
import json
import os
from datetime import datetime
import re
import database as db

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Initialize database on startup
db.init_db()

# OpenRouter configuration
OPENROUTER_API_KEY = os.getenv('OPENROUTER_API_KEY', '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')
OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1'
OPENROUTER_MODEL = os.getenv('OPENROUTER_MODEL', 'google/gemini-2.0-flash-exp:free')

def call_openrouter(messages, system_prompt=None, stream=False, max_tokens=2000):
    """
    Helper function to call OpenRouter API
    """
    url = f"{OPENROUTER_BASE_URL}/chat/completions"
    
    # Format messages for OpenRouter
    openrouter_messages = []
    
    if system_prompt:
        openrouter_messages.append({
            "role": "system",
            "content": system_prompt
        })
    
    for msg in messages:
        openrouter_messages.append({
            "role": msg.get("role", "user"),
            "content": msg.get("content", "")
        })
    
    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "Study Hub"
    }
    
    payload = {
        "model": OPENROUTER_MODEL,
        "messages": openrouter_messages,
        "stream": stream,
        "max_tokens": max_tokens,
        "temperature": 0.7
    }
    
    return requests.post(url, headers=headers, json=payload, stream=stream)

@app.route('/api/chat', methods=['POST'])
def chat():
    """
    Chat endpoint with streaming support
    """
    try:
        data = request.get_json()
        messages = data.get('messages', [])
        
        if not messages or not isinstance(messages, list):
            return jsonify({"error": "Invalid request body"}), 400
        
        system_prompt = "You are a helpful AI assistant for Study Hub, an AI-powered learning platform. Help users understand their documents, answer questions, and provide study assistance. Be friendly, concise, and educational."
        
        def generate():
            try:
                response = call_openrouter(messages, system_prompt, stream=True)
                
                if response.status_code != 200:
                    error_msg = f"OpenRouter API error: {response.status_code}"
                    try:
                        error_data = response.json()
                        error_msg = error_data.get('error', {}).get('message', error_msg)
                    except:
                        pass
                    yield f"0:{json.dumps(f'Error: {error_msg}')}\n"
                    return
                
                for line in response.iter_lines():
                    if line:
                        try:
                            # Remove 'data: ' prefix if present
                            line_str = line.decode('utf-8')
                            if line_str.startswith('data: '):
                                line_str = line_str[6:]
                            
                            if line_str.strip() == '[DONE]':
                                break
                            
                            chunk = json.loads(line_str)
                            if 'choices' in chunk and len(chunk['choices']) > 0:
                                delta = chunk['choices'][0].get('delta', {})
                                content = delta.get('content', '')
                                if content:
                                    # Format for AI SDK compatibility
                                    yield f"0:{json.dumps(content)}\n"
                        except json.JSONDecodeError:
                            continue
                        except Exception as e:
                            print(f"Error processing chunk: {e}")
                            continue
            except requests.exceptions.ConnectionError:
                yield f"0:{json.dumps('Error: Cannot connect to OpenRouter API. Please check your internet connection.')}\n"
            except requests.exceptions.Timeout:
                yield f"0:{json.dumps('Error: Request to OpenRouter API timed out. Please try again.')}\n"
            except Exception as e:
                print(f"Error in generate(): {e}")
                yield f"0:{json.dumps(f'Error: {str(e)}')}\n"
        
        return Response(stream_with_context(generate()), mimetype='text/plain')
    
    except Exception as e:
        print(f"[Flask] Chat API error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({
            "error": f"Internal server error: {str(e)}"
        }), 500

@app.route('/api/generate-flashcards', methods=['POST'])
def generate_flashcards():
    """
    Generate flashcards from document content
    """
    try:
        data = request.get_json()
        document_id = data.get('documentId')
        document_title = data.get('documentTitle', 'the document')
        document_content = data.get('documentContent', '')
        
        # Check if flashcards already exist in database
        if document_id:
            existing_flashcards = db.get_flashcards(document_id)
            if existing_flashcards:
                return jsonify({"flashcards": existing_flashcards})
        
        system_prompt = "You are a helpful study assistant that creates educational flashcards. Return ONLY valid JSON array format with no additional text."
        
        user_message = f"Create 5 flashcards for studying the document: \"{document_title}\""
        if document_content:
            user_message += f"\n\nDocument content:\n{document_content[:2000]}"  # Limit content length
        
        user_message += "\n\nReturn a JSON array with objects containing \"question\" and \"answer\" fields. Example format: [{\"question\": \"What is...\", \"answer\": \"It is...\"}]"
        
        messages = [{
            "role": "user",
            "content": user_message
        }]
        
        response = call_openrouter(messages, system_prompt, stream=False, max_tokens=1500)
        response_data = response.json()
        
        content = response_data.get('choices', [{}])[0].get('message', {}).get('content', '')
        
        # Parse JSON from response
        json_match = re.search(r'\[[\s\S]*\]', content)
        if json_match:
            flashcards = json.loads(json_match.group(0))
        else:
            flashcards = []
        
        # Save to database if document_id is provided
        if document_id and flashcards:
            db.save_flashcards(document_id, flashcards)
        
        return jsonify({"flashcards": flashcards})
    
    except Exception as e:
        print(f"Error generating flashcards: {e}")
        return jsonify({"error": "Failed to generate flashcards"}), 500

@app.route('/api/generate-quiz', methods=['POST'])
def generate_quiz():
    """
    Generate quiz questions from document content
    """
    try:
        data = request.get_json()
        document_id = data.get('documentId')
        document_title = data.get('documentTitle', 'the document')
        document_content = data.get('documentContent', '')
        
        # Check if quiz already exists in database
        if document_id:
            existing_quiz = db.get_quiz(document_id)
            if existing_quiz:
                return jsonify({"questions": existing_quiz['questions']})
        
        system_prompt = "You are a helpful study assistant that creates educational quizzes. Return ONLY valid JSON array format with no additional text."
        
        user_message = f"Create a 5-question multiple choice quiz for the document: \"{document_title}\""
        if document_content:
            user_message += f"\n\nDocument content:\n{document_content[:2000]}"
        
        user_message += "\n\nReturn a JSON array with objects containing \"question\", \"options\" (array of 4 choices), and \"correctAnswer\" (index 0-3). Example: [{\"question\": \"What is...\", \"options\": [\"A\", \"B\", \"C\", \"D\"], \"correctAnswer\": 0}]"
        
        messages = [{
            "role": "user",
            "content": user_message
        }]
        
        response = call_openrouter(messages, system_prompt, stream=False, max_tokens=2000)
        response_data = response.json()
        
        content = response_data.get('choices', [{}])[0].get('message', {}).get('content', '')
        
        # Parse JSON from response
        json_match = re.search(r'\[[\s\S]*\]', content)
        if json_match:
            questions = json.loads(json_match.group(0))
        else:
            questions = []
        
        # Save to database if document_id is provided
        if document_id and questions:
            db.save_quiz(document_id, document_title, questions)
        
        return jsonify({"questions": questions})
    
    except Exception as e:
        print(f"Error generating quiz: {e}")
        return jsonify({"error": "Failed to generate quiz"}), 500

@app.route('/api/generate-summary', methods=['POST'])
def generate_summary():
    """
    Generate summary from document content
    """
    try:
        data = request.get_json()
        document_id = data.get('documentId')
        document_title = data.get('documentTitle', 'the document')
        document_content = data.get('documentContent', '')
        
        # Check if summary already exists in database
        if document_id:
            existing_summary = db.get_summary(document_id)
            if existing_summary:
                return jsonify({"summary": existing_summary['content']})
        
        system_prompt = "You are a helpful study assistant that creates concise, informative summaries of educational content."
        
        user_message = f"Create a comprehensive summary of the following document: \"{document_title}\""
        if document_content:
            user_message += f"\n\nDocument content:\n{document_content[:3000]}"
        
        user_message += "\n\nInclude key points, main concepts, and important takeaways. Format it in a clear, easy-to-read way with bullet points or sections."
        
        messages = [{
            "role": "user",
            "content": user_message
        }]
        
        response = call_openrouter(messages, system_prompt, stream=False, max_tokens=1000)
        response_data = response.json()
        
        summary = response_data.get('choices', [{}])[0].get('message', {}).get('content', '')
        
        # Save to database if document_id is provided
        if document_id and summary:
            db.save_summary(document_id, summary)
        
        return jsonify({"summary": summary})
    
    except Exception as e:
        print(f"Error generating summary: {e}")
        return jsonify({"error": "Failed to generate summary"}), 500

@app.route('/api/generate-timetable', methods=['POST'])
def generate_timetable():
    """
    Generate study timetable using AI
    """
    try:
        data = request.get_json()
        subjects = data.get('subjects', [])
        hours_per_day = data.get('hoursPerDay', 4)
        days = data.get('days', 7)
        preferences = data.get('preferences', '')
        
        system_prompt = "You are a helpful study assistant that creates personalized study timetables. Return ONLY valid JSON format with no additional text."
        
        user_message = f"""Create a study timetable with the following parameters:
- Subjects: {', '.join(subjects) if subjects else 'General studies'}
- Hours per day: {hours_per_day}
- Number of days: {days}
- Preferences: {preferences if preferences else 'Balanced distribution'}

Return a JSON object with the following structure:
{{
  "timetable": [
    {{
      "day": "Monday",
      "sessions": [
        {{"time": "9:00 AM - 10:30 AM", "subject": "Math", "topic": "Algebra", "duration": 90}},
        {{"time": "11:00 AM - 12:00 PM", "subject": "Science", "topic": "Physics", "duration": 60}}
      ]
    }}
  ],
  "tips": ["Tip 1", "Tip 2"]
}}"""
        
        messages = [{
            "role": "user",
            "content": user_message
        }]
        
        response = call_openrouter(messages, system_prompt, stream=False, max_tokens=2000)
        response_data = response.json()
        
        content = response_data.get('choices', [{}])[0].get('message', {}).get('content', '')
        
        # Parse JSON from response
        json_match = re.search(r'\{[\s\S]*\}', content)
        if json_match:
            timetable_data = json.loads(json_match.group(0))
        else:
            timetable_data = {"timetable": [], "tips": []}
        
        return jsonify(timetable_data)
    
    except Exception as e:
        print(f"Error generating timetable: {e}")
        return jsonify({"error": "Failed to generate timetable"}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """
    Health check endpoint
    """
    try:
        # Check if OpenRouter API is accessible
        test_response = requests.get(
            f"{OPENROUTER_BASE_URL}/models",
            headers={"Authorization": f"Bearer {OPENROUTER_API_KEY}"},
            timeout=5
        )
        api_status = "running" if test_response.status_code == 200 else "error"
        
        return jsonify({
            "status": "healthy",
            "api": "OpenRouter",
            "api_status": api_status,
            "model": OPENROUTER_MODEL,
            "database": "connected",
            "timestamp": datetime.now().isoformat()
        })
    except Exception as e:
        return jsonify({
            "status": "unhealthy",
            "api": "OpenRouter",
            "api_status": "not_reachable",
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }), 503

# ==================== USER ENDPOINTS ====================

@app.route('/api/users/register', methods=['POST'])
def register_user():
    """Register a new user"""
    try:
        data = request.get_json()
        email = data.get('email')
        full_name = data.get('fullName')
        password = data.get('password')
        
        if not all([email, full_name, password]):
            return jsonify({"error": "Missing required fields"}), 400
        
        # In production, hash the password properly
        user_id = db.create_user(email, full_name, password)
        
        return jsonify({
            "success": True,
            "user_id": user_id,
            "message": "User registered successfully"
        })
    except Exception as e:
        print(f"Error registering user: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/users/login', methods=['POST'])
def login_user():
    """Login user"""
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        
        user = db.get_user_by_email(email)
        if user and user['password_hash'] == password:
            return jsonify({
                "success": True,
                "user": {
                    "id": user['id'],
                    "email": user['email'],
                    "fullName": user['full_name']
                }
            })
        
        return jsonify({"error": "Invalid credentials"}), 401
    except Exception as e:
        print(f"Error logging in: {e}")
        return jsonify({"error": str(e)}), 500

# ==================== DOCUMENT ENDPOINTS ====================

@app.route('/api/documents', methods=['GET'])
def get_documents():
    """Get all documents for a user"""
    try:
        user_id = request.args.get('user_id')
        if not user_id:
            return jsonify({"error": "user_id required"}), 400
        
        documents = db.get_user_documents(int(user_id))
        return jsonify({"documents": documents})
    except Exception as e:
        print(f"Error getting documents: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/documents', methods=['POST'])
def create_document():
    """Create a new document"""
    try:
        data = request.get_json()
        user_id = data.get('user_id')
        title = data.get('title')
        content = data.get('content', '')
        doc_type = data.get('type', 'text')
        
        document_id = db.create_document(user_id, title, content, doc_type)
        
        return jsonify({
            "success": True,
            "document_id": document_id
        })
    except Exception as e:
        print(f"Error creating document: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/documents/<int:document_id>', methods=['GET'])
def get_document(document_id):
    """Get a specific document"""
    try:
        document = db.get_document(document_id)
        if not document:
            return jsonify({"error": "Document not found"}), 404
        
        return jsonify({"document": document})
    except Exception as e:
        print(f"Error getting document: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/documents/<int:document_id>', methods=['PUT'])
def update_document(document_id):
    """Update a document"""
    try:
        data = request.get_json()
        title = data.get('title')
        content = data.get('content')
        
        db.update_document(document_id, title, content)
        
        return jsonify({
            "success": True,
            "message": "Document updated successfully"
        })
    except Exception as e:
        print(f"Error updating document: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/documents/<int:document_id>', methods=['DELETE'])
def delete_document(document_id):
    """Delete a document"""
    try:
        user_id = request.args.get('user_id')
        if not user_id:
            return jsonify({"error": "user_id required"}), 400
        
        db.delete_document(document_id, int(user_id))
        
        return jsonify({"success": True})
    except Exception as e:
        print(f"Error deleting document: {e}")
        return jsonify({"error": str(e)}), 500

# ==================== CHAT ENDPOINTS ====================

@app.route('/api/chat/history/<int:document_id>', methods=['GET'])
def get_chat_history_endpoint(document_id):
    """Get chat history for a document"""
    try:
        messages = db.get_chat_history(document_id)
        return jsonify({"messages": messages})
    except Exception as e:
        print(f"Error getting chat history: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/chat/save', methods=['POST'])
def save_chat_message_endpoint():
    """Save a chat message"""
    try:
        data = request.get_json()
        document_id = data.get('document_id')
        role = data.get('role')
        content = data.get('content')
        
        message_id = db.save_chat_message(document_id, role, content)
        
        return jsonify({
            "success": True,
            "message_id": message_id
        })
    except Exception as e:
        print(f"Error saving chat message: {e}")
        return jsonify({"error": str(e)}), 500

# ==================== TIMETABLE ENDPOINTS ====================

@app.route('/api/timetables', methods=['GET'])
def get_timetables():
    """Get all timetables for a user"""
    try:
        user_id = request.args.get('user_id')
        if not user_id:
            return jsonify({"error": "user_id required"}), 400
        
        timetables = db.get_user_timetables(int(user_id))
        return jsonify({"timetables": timetables})
    except Exception as e:
        print(f"Error getting timetables: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/timetables', methods=['POST'])
def create_timetable_endpoint():
    """Create a new timetable"""
    try:
        data = request.get_json()
        user_id = data.get('user_id')
        title = data.get('title', 'My Timetable')
        sessions = data.get('sessions', [])
        
        timetable_id = db.create_timetable(user_id, title, sessions)
        
        return jsonify({
            "success": True,
            "timetable_id": timetable_id
        })
    except Exception as e:
        print(f"Error creating timetable: {e}")
        return jsonify({"error": str(e)}), 500

# ==================== SAVED JOBS ENDPOINTS ====================

@app.route('/api/jobs/saved', methods=['GET'])
def get_saved_jobs_endpoint():
    """Get all saved jobs for a user"""
    try:
        user_id = request.args.get('user_id')
        if not user_id:
            return jsonify({"error": "user_id required"}), 400
        
        jobs = db.get_saved_jobs(int(user_id))
        return jsonify({"jobs": jobs})
    except Exception as e:
        print(f"Error getting saved jobs: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/jobs/saved', methods=['POST'])
def save_job_endpoint():
    """Save a job for a user"""
    try:
        data = request.get_json()
        user_id = data.get('user_id')
        job_title = data.get('job_title')
        company = data.get('company')
        location = data.get('location', '')
        job_type = data.get('job_type', '')
        description = data.get('description', '')
        url = data.get('url', '')
        
        job_id = db.save_job(user_id, job_title, company, location, job_type, description, url)
        
        return jsonify({
            "success": True,
            "job_id": job_id
        })
    except Exception as e:
        print(f"Error saving job: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/jobs/saved/<int:job_id>', methods=['DELETE'])
def delete_saved_job_endpoint(job_id):
    """Delete a saved job"""
    try:
        user_id = request.args.get('user_id')
        if not user_id:
            return jsonify({"error": "user_id required"}), 400
        
        db.delete_saved_job(job_id, int(user_id))
        
        return jsonify({"success": True})
    except Exception as e:
        print(f"Error deleting saved job: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_ENV', 'development') == 'development'
    app.run(host='0.0.0.0', port=port, debug=debug)
