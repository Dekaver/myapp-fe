<script>
  import { onMount } from 'svelte';
  import { api } from '../api.js';
  import { auth } from '../stores/auth.js';

  let protectedData = null;
  let loading = false;
  let error = null;

  async function fetchProtectedData() {
    loading = true;
    error = null;
    try {
      protectedData = await api.getProtected();
    } catch (err) {
      error = err.message;
    } finally {
      loading = false;
    }
  }

  onMount(() => {
    if ($auth.user) {
      fetchProtectedData();
    }
  });
</script>

<div class="w-full min-h-full p-4 md:p-8 bg-gray-50">
  <div class="text-center mb-12">
    <h1 class="text-4xl md:text-5xl font-bold gradient-text mb-2">Dashboard</h1>
    <p class="text-lg text-gray-600">Welcome back{$auth.user ? `, ${$auth.user.name.split(' ')[0]}` : ''}! 👋</p>
  </div>

  {#if $auth.user}
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8">
      <div class="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200 flex gap-4 items-center">
        <div class="w-15 h-15 flex items-center justify-center bg-gradient-to-r from-purple-600 to-purple-800 rounded-xl text-3xl">
          👤
        </div>
        <div class="flex-1">
          <h3 class="text-xs font-medium text-gray-600 uppercase tracking-wider mb-1">Profile Status</h3>
          <p class="text-xl font-semibold text-gray-900">Active</p>
        </div>
      </div>

      <div class="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200 flex gap-4 items-center">
        <div class="w-15 h-15 flex items-center justify-center bg-gradient-to-r from-purple-600 to-purple-800 rounded-xl text-3xl">
          ✓
        </div>
        <div class="flex-1">
          <h3 class="text-xs font-medium text-gray-600 uppercase tracking-wider mb-1">Email Status</h3>
          <p class="text-xl font-semibold text-gray-900">{$auth.user.verified_email ? 'Verified' : 'Unverified'}</p>
        </div>
      </div>

      <div class="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200 flex gap-4 items-center sm:col-span-2 lg:col-span-1">
        <div class="w-15 h-15 flex items-center justify-center bg-gradient-to-r from-purple-600 to-purple-800 rounded-xl text-3xl">
          🔐
        </div>
        <div class="flex-1">
          <h3 class="text-xs font-medium text-gray-600 uppercase tracking-wider mb-1">Authentication</h3>
          <p class="text-xl font-semibold text-gray-900">{$auth.user.username ? 'Local' : 'Google OAuth'}</p>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl p-6 md:p-8 shadow-sm mb-8">
      <h2 class="text-2xl font-bold text-gray-900 mb-6">Your Profile</h2>
      <div class="flex flex-col md:flex-row gap-8 items-start md:items-center">
        {#if $auth.user.picture}
          <img src={$auth.user.picture} alt={$auth.user.name} class="w-30 h-30 rounded-xl object-cover shadow-md" />
        {/if}
        <div class="flex-1 grid gap-4 w-full">
          <div class="flex flex-col sm:flex-row gap-3 p-4 bg-gray-50 rounded-lg">
            <span class="font-semibold text-gray-600 min-w-[120px]">Name:</span>
            <span class="text-gray-900">{$auth.user.name}</span>
          </div>
          <div class="flex flex-col sm:flex-row gap-3 p-4 bg-gray-50 rounded-lg">
            <span class="font-semibold text-gray-600 min-w-[120px]">Email:</span>
            <span class="text-gray-900">{$auth.user.email}</span>
          </div>
          {#if $auth.user.username}
            <div class="flex flex-col sm:flex-row gap-3 p-4 bg-gray-50 rounded-lg">
              <span class="font-semibold text-gray-600 min-w-[120px]">Username:</span>
              <span class="text-gray-900">{$auth.user.username}</span>
            </div>
          {/if}
          <div class="flex flex-col sm:flex-row gap-3 p-4 bg-gray-50 rounded-lg">
            <span class="font-semibold text-gray-600 min-w-[120px]">User ID:</span>
            <span class="text-gray-900 font-mono text-sm">{$auth.user.id}</span>
          </div>
          <div class="flex flex-col sm:flex-row gap-3 p-4 bg-gray-50 rounded-lg">
            <span class="font-semibold text-gray-600 min-w-[120px]">Email Verified:</span>
            <span class="px-3 py-1 rounded text-sm font-medium {$auth.user.verified_email ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
              {$auth.user.verified_email ? '✓ Verified' : '✗ Not Verified'}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl p-6 md:p-8 shadow-sm">
      <h2 class="text-2xl font-bold text-gray-900 mb-4">Protected API Test</h2>
      <p class="text-gray-600 mb-6">This section fetches data from a protected endpoint that requires authentication.</p>

      {#if loading}
        <div class="text-center py-8 text-gray-600">Loading...</div>
      {:else if error}
        <div class="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">{error}</div>
      {:else if protectedData}
        <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
          <h3 class="text-xs font-medium text-gray-600 uppercase tracking-wider mb-2">Response from /protected:</h3>
          <pre class="text-sm text-gray-900 overflow-x-auto">{JSON.stringify(protectedData, null, 2)}</pre>
        </div>
      {/if}

      <button
        class="bg-gradient-to-r from-purple-600 to-purple-800 text-white px-6 py-3 rounded-lg font-medium hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:hover:translate-y-0"
        on:click={fetchProtectedData}
        disabled={loading}
      >
        Refresh Protected Data
      </button>
    </div>
  {/if}
</div>
