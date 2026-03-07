// API utility functions for calling the Flask backend

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// ==================== USER APIs ====================

/**
 * Register a new user
 */
export async function registerUser(email, fullName, password) {
  const response = await fetch(`${API_BASE_URL}/users/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, fullName, password }),
  });

  if (!response.ok) {
    throw new Error('Failed to register user');
  }

  return response.json();
}

/**
 * Login user
 */
export async function loginUser(email, password) {
  const response = await fetch(`${API_BASE_URL}/users/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error('Failed to login');
  }

  return response.json();
}

// ==================== DOCUMENT APIs ====================

/**
 * Get all documents for a user
 */
export async function getUserDocuments(userId) {
  const response = await fetch(`${API_BASE_URL}/documents?user_id=${userId}`);
  
  if (!response.ok) {
    throw new Error('Failed to get documents');
  }

  return response.json();
}

/**
 * Create a new document
 */
export async function createDocument(userId, title, content = '', type = 'text') {
  const response = await fetch(`${API_BASE_URL}/documents`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ user_id: userId, title, content, type }),
  });

  if (!response.ok) {
    throw new Error('Failed to create document');
  }

  return response.json();
}

/**
 * Get a specific document
 */
export async function getDocument(documentId) {
  const response = await fetch(`${API_BASE_URL}/documents/${documentId}`);
  
  if (!response.ok) {
    throw new Error('Failed to get document');
  }

  return response.json();
}

// ==================== CHAT APIs ====================

/**
 * Get chat history for a document
 */
export async function getChatHistory(documentId) {
  const response = await fetch(`${API_BASE_URL}/chat/history/${documentId}`);
  
  if (!response.ok) {
    throw new Error('Failed to get chat history');
  }

  return response.json();
}

/**
 * Save a chat message
 */
export async function saveChatMessage(documentId, role, content) {
  const response = await fetch(`${API_BASE_URL}/chat/save`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ document_id: documentId, role, content }),
  });

  if (!response.ok) {
    throw new Error('Failed to save chat message');
  }

  return response.json();
}

// ==================== AI GENERATION APIs ====================

/**
 * Chat API - Streaming
 */
export async function sendChatMessage(messages) {
  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ messages }),
  });

  if (!response.ok) {
    throw new Error('Failed to send message');
  }

  return response;
}

/**
 * Generate Flashcards
 */
export async function generateFlashcards(documentId, documentTitle, documentContent = '') {
  const response = await fetch(`${API_BASE_URL}/generate-flashcards`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      documentId,
      documentTitle,
      documentContent,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to generate flashcards');
  }

  return response.json();
}

/**
 * Generate Quiz
 */
export async function generateQuiz(documentId, documentTitle, documentContent = '') {
  const response = await fetch(`${API_BASE_URL}/generate-quiz`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      documentId,
      documentTitle,
      documentContent,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to generate quiz');
  }

  return response.json();
}

/**
 * Generate Summary
 */
export async function generateSummary(documentId, documentTitle, documentContent = '') {
  const response = await fetch(`${API_BASE_URL}/generate-summary`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      documentId,
      documentTitle,
      documentContent,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to generate summary');
  }

  return response.json();
}

/**
 * Generate Timetable
 */
export async function generateTimetable(subjects, hoursPerDay, days, preferences = '') {
  const response = await fetch(`${API_BASE_URL}/generate-timetable`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      subjects,
      hoursPerDay,
      days,
      preferences,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to generate timetable');
  }

  return response.json();
}

/**
 * Health Check
 */
export async function checkHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);
  
  if (!response.ok) {
    throw new Error('Health check failed');
  }

  return response.json();
}

// ==================== TIMETABLE APIs ====================

/**
 * Get all timetables for a user
 */
export async function getUserTimetables(userId) {
  const response = await fetch(`${API_BASE_URL}/timetables?user_id=${userId}`);
  
  if (!response.ok) {
    throw new Error('Failed to get timetables');
  }

  return response.json();
}

/**
 * Create a new timetable
 */
export async function createTimetable(userId, title, sessions) {
  const response = await fetch(`${API_BASE_URL}/timetables`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ user_id: userId, title, sessions }),
  });

  if (!response.ok) {
    throw new Error('Failed to create timetable');
  }

  return response.json();
}

// ==================== SAVED JOBS APIs ====================

/**
 * Get all saved jobs for a user
 */
export async function getSavedJobs(userId) {
  const response = await fetch(`${API_BASE_URL}/jobs/saved?user_id=${userId}`);
  
  if (!response.ok) {
    throw new Error('Failed to get saved jobs');
  }

  return response.json();
}

/**
 * Save a job for a user
 */
export async function saveJob(userId, jobData) {
  const response = await fetch(`${API_BASE_URL}/jobs/saved`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ user_id: userId, ...jobData }),
  });

  if (!response.ok) {
    throw new Error('Failed to save job');
  }

  return response.json();
}

/**
 * Delete a saved job
 */
export async function deleteSavedJob(userId, jobId) {
  const response = await fetch(`${API_BASE_URL}/jobs/saved/${jobId}?user_id=${userId}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete saved job');
  }

  return response.json();
}
