<script>
  import { onMount } from 'svelte';
  import { getGoogleLoginUrl } from '../api.js';
  import { auth } from '../stores/auth.js';
  import { navigate } from '../router.js';

  const googleLoginUrl = getGoogleLoginUrl();
  const GOOGLE_CLIENT_ID = '742295254223-u6avp54ljjtk8b7fcvbdisbg65a8eh1e.apps.googleusercontent.com';

  let oneTapInitialized = false;
  let isRegistering = false;
  let error = '';
  let loading = false;

  // Form fields
  let identifier = '';
  let username = '';
  let email = '';
  let name = '';
  let password = '';

  // Handle Google One Tap credential response
  async function handleCredentialResponse(response) {
    try {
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
      auth.setUser(data.user);
      navigate('/dashboard', true);
    } catch (error) {
      console.error('One Tap sign-in failed:', error);
    }
  }

  // Handle local login
  async function handleLogin(event) {
    event.preventDefault();
    error = '';
    loading = true;

    try {
      const response = await fetch('/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          identifier: identifier.trim(),
          password: password,
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Login failed');
      }

      const data = await response.json();
      auth.setUser(data.user);
      navigate('/dashboard', true);
    } catch (err) {
      error = err.message;
    } finally {
      loading = false;
    }
  }

  // Handle local registration
  async function handleRegister(event) {
    event.preventDefault();
    error = '';
    loading = true;

    try {
      const response = await fetch('/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          name: name.trim(),
          password: password,
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Registration failed');
      }

      const data = await response.json();
      auth.setUser(data.user);
      navigate('/dashboard', true);
    } catch (err) {
      error = err.message;
    } finally {
      loading = false;
    }
  }

  function toggleMode() {
    isRegistering = !isRegistering;
    error = '';
    // Clear form fields
    identifier = '';
    username = '';
    email = '';
    name = '';
    password = '';
  }

  // Initialize Google One Tap
  onMount(() => {
    if (typeof window.google === 'undefined') {
      const checkGoogle = setInterval(() => {
        if (typeof window.google !== 'undefined' && !oneTapInitialized) {
          clearInterval(checkGoogle);
          initializeOneTap();
        }
      }, 100);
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

<div class="flex justify-center items-center min-h-screen bg-gradient-to-br from-purple-600 to-purple-900 p-4">
  <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
    <h1 class="text-3xl font-bold text-center gradient-text mb-2">Welcome to MyApp</h1>
    <p class="text-center text-gray-600 mb-6">{isRegistering ? 'Create a new account' : 'Please sign in to continue'}</p>

    {#if error}
      <div class="bg-red-50 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">{error}</div>
    {/if}

    {#if !isRegistering}
      <!-- Login Form -->
      <form on:submit={handleLogin} class="mb-6">
        <div class="mb-4">
          <input
            type="text"
            bind:value={identifier}
            placeholder="Username or Email"
            required
            disabled={loading}
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
          />
        </div>
        <div class="mb-6">
          <input
            type="password"
            bind:value={password}
            placeholder="Password"
            required
            disabled={loading}
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          class="w-full bg-gradient-to-r from-purple-600 to-purple-800 text-white py-3 rounded-lg font-medium hover:shadow-lg transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
    {:else}
      <!-- Registration Form -->
      <form on:submit={handleRegister} class="mb-6">
        <div class="mb-4">
          <input
            type="text"
            bind:value={username}
            placeholder="Username"
            required
            disabled={loading}
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
          />
        </div>
        <div class="mb-4">
          <input
            type="email"
            bind:value={email}
            placeholder="Email"
            required
            disabled={loading}
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
          />
        </div>
        <div class="mb-4">
          <input
            type="text"
            bind:value={name}
            placeholder="Full Name"
            required
            disabled={loading}
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
          />
        </div>
        <div class="mb-6">
          <input
            type="password"
            bind:value={password}
            placeholder="Password (min 8 characters)"
            required
            minlength="8"
            disabled={loading}
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          class="w-full bg-gradient-to-r from-purple-600 to-purple-800 text-white py-3 rounded-lg font-medium hover:shadow-lg transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? 'Creating account...' : 'Sign Up'}
        </button>
      </form>
    {/if}

    <div class="flex items-center my-6">
      <div class="flex-1 h-px bg-gray-300"></div>
      <span class="px-4 text-sm text-gray-500">OR</span>
      <div class="flex-1 h-px bg-gray-300"></div>
    </div>

    <a
      href={googleLoginUrl}
      class="flex items-center justify-center gap-3 w-full bg-white border border-gray-300 py-3 rounded-lg font-medium hover:bg-gray-50 hover:shadow-md transition-all duration-200"
    >
      <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
        <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
        <path d="M9.003 18c2.43 0 4.467-.806 5.956-2.18L12.05 13.56c-.806.54-1.836.86-3.047.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9.003 18z" fill="#34A853"/>
        <path d="M3.964 10.712c-.18-.54-.282-1.117-.282-1.71 0-.593.102-1.17.282-1.71V4.96H.957C.347 6.175 0 7.55 0 9.002c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
        <path d="M9.003 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.464.891 11.428 0 9.003 0 5.482 0 2.438 2.017.957 4.958L3.964 7.29c.708-2.127 2.692-3.71 5.036-3.71z" fill="#EA4335"/>
      </svg>
      Sign in with Google
    </a>

    <button
      class="w-full mt-6 text-purple-600 text-sm underline hover:text-purple-800 transition-colors"
      on:click={toggleMode}
      type="button"
    >
      {isRegistering ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
    </button>
  </div>
</div>
