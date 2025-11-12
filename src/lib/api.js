// Use empty string to make requests to same origin (uses Vite proxy)
const API_URL = '';

// API client with credentials for cookie-based auth
async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: 'include', // Important for cookies
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || 'Request failed');
  }

  // Handle no-content responses
  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  // Get current user
  getCurrentUser: () => apiRequest('/auth/me'),

  // Logout
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),

  // Get health
  health: () => apiRequest('/health'),

  // Protected endpoint example
  getProtected: () => apiRequest('/protected'),
};

// Google OAuth login URL - use same origin (proxied)
export const getGoogleLoginUrl = () => '/auth/google/login';
