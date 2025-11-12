<script>
  import { onMount } from 'svelte';
  import { getGoogleLoginUrl, api } from '../api.js';
  import { auth } from '../stores/auth.js';
  import { navigate } from '../router.js';

  const googleLoginUrl = getGoogleLoginUrl();
  const GOOGLE_CLIENT_ID = '742295254223-u6avp54ljjtk8b7fcvbdisbg65a8eh1e.apps.googleusercontent.com';

  let oneTapInitialized = false;

  // Handle Google One Tap credential response
  async function handleCredentialResponse(response) {
    try {
      // Send credential to backend for verification
      const result = await fetch('/auth/google/onetap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          credential: response.credential
        })
      });

      if (!result.ok) {
        throw new Error('Failed to verify credential');
      }

      const data = await result.json();

      // Update auth state
      auth.setUser(data.user);

      // Navigate to dashboard
      navigate('/dashboard', true);
    } catch (error) {
      console.error('One Tap sign-in failed:', error);
    }
  }

  // Initialize Google One Tap
  onMount(() => {
    if (typeof window.google === 'undefined') {
      // Wait for Google library to load
      const checkGoogle = setInterval(() => {
        if (typeof window.google !== 'undefined' && !oneTapInitialized) {
          clearInterval(checkGoogle);
          initializeOneTap();
        }
      }, 100);

      // Stop checking after 5 seconds
      setTimeout(() => clearInterval(checkGoogle), 5000);
    } else {
      initializeOneTap();
    }
  });

  function initializeOneTap() {
    if (oneTapInitialized) return;
    oneTapInitialized = true;

    try {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: false,
      });

      // Display the One Tap prompt
      window.google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          console.log('One Tap not displayed:', notification.getNotDisplayedReason());
        }
      });
    } catch (error) {
      console.error('Failed to initialize Google One Tap:', error);
    }
  }
</script>

<div class="login-container">
  <div class="login-card">
    <h1>Welcome to MyApp</h1>
    <p>Please sign in to continue</p>

    <a href={googleLoginUrl} class="google-login-btn">
      <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
        <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
        <path d="M9.003 18c2.43 0 4.467-.806 5.956-2.18L12.05 13.56c-.806.54-1.836.86-3.047.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9.003 18z" fill="#34A853"/>
        <path d="M3.964 10.712c-.18-.54-.282-1.117-.282-1.71 0-.593.102-1.17.282-1.71V4.96H.957C.347 6.175 0 7.55 0 9.002c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
        <path d="M9.003 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.464.891 11.428 0 9.003 0 5.482 0 2.438 2.017.957 4.958L3.964 7.29c.708-2.127 2.692-3.71 5.036-3.71z" fill="#EA4335"/>
      </svg>
      Sign in with Google
    </a>

    <p class="login-info">
      You'll be redirected to Google to complete the sign-in process.
    </p>
  </div>
</div>

<style>
  .login-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  }

  .login-card {
    background: white;
    padding: 3rem;
    border-radius: 12px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    text-align: center;
    max-width: 400px;
    width: 90%;
  }

  h1 {
    margin: 0 0 0.5rem 0;
    color: #333;
    font-size: 2rem;
  }

  p {
    color: #666;
    margin-bottom: 2rem;
  }

  .google-login-btn {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    background: white;
    color: #444;
    padding: 12px 24px;
    border: 1px solid #ddd;
    border-radius: 6px;
    font-size: 16px;
    font-weight: 500;
    text-decoration: none;
    transition: all 0.2s;
    cursor: pointer;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  .google-login-btn:hover {
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
    transform: translateY(-1px);
    border-color: #ccc;
  }

  .google-login-btn:active {
    transform: translateY(0);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  .login-info {
    font-size: 0.875rem;
    color: #888;
    margin-top: 1.5rem;
    margin-bottom: 0;
  }
</style>
