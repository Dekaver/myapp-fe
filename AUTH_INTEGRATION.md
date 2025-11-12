# Frontend Authentication Integration

This Svelte frontend integrates with the Go backend's Google OAuth2 authentication system.

## Features

- Google OAuth2 login
- Session-based authentication with cookies
- Auto-detection of authentication state
- Protected routes and API calls
- User profile display
- Logout functionality

## Project Structure

```
src/
├── lib/
│   ├── stores/
│   │   └── auth.js          # Authentication state store
│   ├── components/
│   │   ├── Login.svelte     # Login page with Google sign-in
│   │   ├── Header.svelte    # Header with user menu
│   │   └── Home.svelte      # Protected home page
│   └── api.js               # API client for backend communication
├── App.svelte               # Main app component
└── main.js
```

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**

   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

   The default configuration points to `http://localhost:8080` for the backend.

3. **Start the development server:**
   ```bash
   npm run dev
   ```

## How It Works

### Authentication Flow

1. **Initial Load:**
   - App checks if user is authenticated by calling `/auth/me`
   - If authenticated, user data is stored in the auth store
   - If not authenticated, Login page is shown

2. **Login:**
   - User clicks "Sign in with Google"
   - Redirected to backend `/auth/google/login`
   - Backend redirects to Google OAuth consent screen
   - After approval, Google redirects to backend `/auth/google/callback`
   - Backend creates session and redirects back to frontend
   - Frontend detects authentication and loads user data

3. **Logout:**
   - User clicks logout in dropdown menu
   - Frontend calls `/auth/logout` endpoint
   - Backend clears session
   - Frontend clears auth store and shows login page

### Auth Store

The auth store (`lib/stores/auth.js`) manages authentication state:

```javascript
{
  user: null | {
    id: string,
    email: string,
    name: string,
    picture: string,
    verified_email: boolean
  },
  loading: boolean,
  error: string | null
}
```

### API Client

The API client (`lib/api.js`) handles all backend communication:

- Automatically includes credentials (cookies) in all requests
- Provides helper functions for common endpoints
- Handles errors and JSON parsing

### Components

#### Login.svelte
- Beautiful login page with Google sign-in button
- Gradient background
- Google branding compliant

#### Header.svelte
- Sticky header with app logo
- User menu dropdown with:
  - User avatar and name
  - Email display
  - Logout button

#### Home.svelte
- Welcome message with user's first name
- Profile card showing user information
- Protected API test section
- Demonstrates calling authenticated endpoints

## Using Authentication in Your Components

### Check if User is Authenticated

```svelte
<script>
  import { auth } from './lib/stores/auth.js';
</script>

{#if $auth.user}
  <p>Welcome, {$auth.user.name}!</p>
{:else}
  <p>Please log in</p>
{/if}
```

### Call Protected API Endpoints

```svelte
<script>
  import { api } from './lib/api.js';

  async function fetchData() {
    try {
      const data = await api.getProtected();
      console.log(data);
    } catch (error) {
      console.error('Failed to fetch:', error);
    }
  }
</script>
```

### Add New API Endpoints

Edit `lib/api.js`:

```javascript
export const api = {
  // ... existing methods

  // Add your new endpoint
  getUsers: () => apiRequest('/api/users'),
  createPost: (data) => apiRequest('/api/posts', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
};
```

## Environment Variables

- `VITE_API_URL` - Backend API URL (default: `http://localhost:8080`)

## Development Tips

1. **CORS Configuration:**
   - The backend is configured to accept credentials from all origins in development
   - In production, update `be/internal/server/routes.go` to only allow your frontend domain

2. **Session Cookies:**
   - Authentication uses HTTP-only cookies
   - Cookies are automatically sent with all API requests via `credentials: 'include'`

3. **Hot Reload:**
   - Frontend hot reloads automatically during development
   - Authentication state persists across hot reloads

4. **Testing:**
   - Test the full OAuth flow with the backend running
   - Mock API responses for component testing if needed

## Common Issues

### "Not authenticated" error
- Make sure backend is running on port 8080
- Check that CORS is properly configured
- Verify cookies are enabled in browser

### Login redirect not working
- Ensure `GOOGLE_REDIRECT_URL` in backend `.env` matches your setup
- Check Google Console has the correct redirect URI

### API calls failing
- Verify `VITE_API_URL` points to correct backend
- Check browser console for CORS errors
- Ensure backend endpoints are accessible

## Production Deployment

1. Update `VITE_API_URL` to production backend URL
2. Build the frontend:
   ```bash
   npm run build
   ```
3. Deploy the `dist/` folder to your hosting provider
4. Ensure backend CORS allows your production domain
