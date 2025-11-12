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

<div class="dashboard">
  <div class="welcome-section">
    <h1>Dashboard</h1>
    <p class="subtitle">Welcome back{$auth.user ? `, ${$auth.user.name.split(' ')[0]}` : ''}! 👋</p>
  </div>

  {#if $auth.user}
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">👤</div>
        <div class="stat-content">
          <h3>Profile Status</h3>
          <p class="stat-value">Active</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">✓</div>
        <div class="stat-content">
          <h3>Email Status</h3>
          <p class="stat-value">{$auth.user.verified_email ? 'Verified' : 'Unverified'}</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🔐</div>
        <div class="stat-content">
          <h3>Authentication</h3>
          <p class="stat-value">Google OAuth</p>
        </div>
      </div>
    </div>

    <div class="user-card">
      <h2>Your Profile</h2>
      <div class="profile-info">
        {#if $auth.user.picture}
          <img src={$auth.user.picture} alt={$auth.user.name} class="profile-picture" />
        {/if}
        <div class="info-grid">
          <div class="info-item">
            <span class="label">Name:</span>
            <span class="value">{$auth.user.name}</span>
          </div>
          <div class="info-item">
            <span class="label">Email:</span>
            <span class="value">{$auth.user.email}</span>
          </div>
          <div class="info-item">
            <span class="label">User ID:</span>
            <span class="value">{$auth.user.id}</span>
          </div>
          <div class="info-item">
            <span class="label">Email Verified:</span>
            <span class="value badge" class:verified={$auth.user.verified_email}>
              {$auth.user.verified_email ? '✓ Verified' : '✗ Not Verified'}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="protected-section">
      <h2>Protected API Test</h2>
      <p>This section fetches data from a protected endpoint that requires authentication.</p>

      {#if loading}
        <div class="loading">Loading...</div>
      {:else if error}
        <div class="error">Error: {error}</div>
      {:else if protectedData}
        <div class="api-response">
          <h3>Response from /protected:</h3>
          <pre>{JSON.stringify(protectedData, null, 2)}</pre>
        </div>
      {/if}

      <button class="refresh-btn" on:click={fetchProtectedData} disabled={loading}>
        Refresh Protected Data
      </button>
    </div>
  {/if}
</div>

<style>
  .dashboard {
    min-height: 100%;
    padding: 2rem 2rem;
    background: #f9fafb;
  }

  .welcome-section {
    text-align: center;
    margin-bottom: 3rem;
  }

  h1 {
    font-size: 2.5rem;
    margin: 0 0 0.5rem 0;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .subtitle {
    color: #6b7280;
    font-size: 1.125rem;
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
  }

  .stat-card {
    background: white;
    border-radius: 12px;
    padding: 1.5rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    display: flex;
    gap: 1rem;
    align-items: center;
    transition: transform 0.2s, box-shadow 0.2s;
  }

  .stat-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  .stat-icon {
    font-size: 2.5rem;
    width: 60px;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 12px;
  }

  .stat-content {
    flex: 1;
  }

  .stat-content h3 {
    margin: 0 0 0.25rem 0;
    font-size: 0.875rem;
    color: #6b7280;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .stat-value {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 600;
    color: #111827;
  }

  .user-card, .protected-section {
    background: white;
    border-radius: 12px;
    padding: 2rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    margin-bottom: 2rem;
  }

  h2 {
    margin: 0 0 1.5rem 0;
    color: #111827;
    font-size: 1.5rem;
  }

  .profile-info {
    display: flex;
    gap: 2rem;
    align-items: flex-start;
  }

  .profile-picture {
    width: 120px;
    height: 120px;
    border-radius: 12px;
    object-fit: cover;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  }

  .info-grid {
    flex: 1;
    display: grid;
    gap: 1rem;
  }

  .info-item {
    display: flex;
    gap: 0.75rem;
    padding: 0.75rem;
    background: #f9fafb;
    border-radius: 8px;
  }

  .label {
    font-weight: 600;
    color: #6b7280;
    min-width: 120px;
  }

  .value {
    color: #111827;
  }

  .badge {
    padding: 0.25rem 0.75rem;
    border-radius: 4px;
    font-size: 0.875rem;
    font-weight: 500;
  }

  .badge.verified {
    background: #d1fae5;
    color: #065f46;
  }

  .protected-section p {
    color: #6b7280;
    margin-bottom: 1.5rem;
  }

  .loading {
    text-align: center;
    padding: 2rem;
    color: #6b7280;
  }

  .error {
    padding: 1rem;
    background: #fef2f2;
    border: 1px solid #fecaca;
    border-radius: 8px;
    color: #dc2626;
  }

  .api-response {
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 1rem;
    margin-bottom: 1rem;
  }

  .api-response h3 {
    margin: 0 0 0.5rem 0;
    font-size: 0.875rem;
    color: #6b7280;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  pre {
    margin: 0;
    overflow-x: auto;
    font-size: 0.875rem;
    color: #111827;
  }

  .refresh-btn {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    font-weight: 500;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
    font-family: inherit;
    font-size: 1rem;
  }

  .refresh-btn:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  }

  .refresh-btn:active:not(:disabled) {
    transform: translateY(0);
  }

  .refresh-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  @media (max-width: 768px) {
    .dashboard {
      padding: 1rem;
    }

    .stats-grid {
      grid-template-columns: 1fr;
    }

    .profile-info {
      flex-direction: column;
      align-items: center;
      text-align: center;
    }

    .info-item {
      flex-direction: column;
      text-align: left;
    }

    .label {
      min-width: auto;
    }

    h1 {
      font-size: 2rem;
    }
  }
</style>
