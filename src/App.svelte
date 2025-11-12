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
  <div class="flex flex-col justify-center items-center min-h-screen bg-gradient-to-br from-purple-600 to-purple-900 text-white">
    <div class="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
    <p class="mt-4 text-lg">Loading...</p>
  </div>
{:else if $auth.user}
  <Layout>
    <svelte:component this={Component} />
  </Layout>
{:else}
  <svelte:component this={Component} />
{/if}

