<script>
  import { onMount } from 'svelte';
  import { auth } from './lib/stores/auth.js';
  import { api } from './lib/api.js';
  import { currentRoute, navigate } from './lib/router.js';
  import Layout from './lib/components/Layout.svelte';
  import Login from './lib/components/Login.svelte';
  import Dashboard from './lib/components/Dashboard.svelte';
  import Home from './lib/components/Home.svelte';

  // Check if user is authenticated on mount
  onMount(async () => {
    try {
      const userData = await api.getCurrentUser();
      auth.setUser(userData.user);
      // Redirect to dashboard if user is authenticated and on login page
      if ($currentRoute === '/') {
        navigate('/dashboard', true);
      }
    } catch (error) {
      // User is not authenticated, redirect to login
      auth.setLoading(false);
      if ($currentRoute !== '/') {
        navigate('/', true);
      }
    }
  });

  // Reactive component based on route
  $: Component = getComponentForRoute($currentRoute);

  function getComponentForRoute(path) {
    if (path === '/dashboard') {
      return Dashboard;
    } else if (path === '/profile') {
      return Home;
    } else if (path === '/settings') {
      return Home;
    }
    // Default to Login for all other routes
    return Login;
  }
</script>

{#if $auth.loading}
  <div class="loading-screen">
    <div class="spinner"></div>
    <p>Loading...</p>
  </div>
{:else if $auth.user}
  <Layout>
    <svelte:component this={Component} />
  </Layout>
{:else}
  <svelte:component this={Component} />
{/if}

<style>
  :global(body) {
    margin: 0;
    padding: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
    background: #f9fafb;
  }

  .loading-screen {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
  }

  .spinner {
    width: 50px;
    height: 50px;
    border: 4px solid rgba(255, 255, 255, 0.3);
    border-top-color: white;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .loading-screen p {
    margin-top: 1rem;
    font-size: 1.125rem;
  }
</style>
