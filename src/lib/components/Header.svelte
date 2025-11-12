<script>
  import { auth } from '../stores/auth.js';

  let showDropdown = false;

  async function handleLogout() {
    // Clear frontend auth state first
    auth.logout();
    showDropdown = false;

    // Make POST request to logout endpoint (backend expects POST)
    try {
      const response = await fetch('/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });

      // Backend will redirect, but we handle it in JS
      if (response.redirected) {
        window.location.href = response.url;
      } else if (response.ok) {
        window.location.href = '/';
      }
    } catch (error) {
      console.error('Logout failed:', error);
      // Still redirect to home on error
      window.location.href = '/';
    }
  }

  function toggleDropdown() {
    showDropdown = !showDropdown;
  }

  // Close dropdown when clicking outside
  function handleClickOutside(event) {
    if (showDropdown && !event.target.closest('.user-menu')) {
      showDropdown = false;
    }
  }
</script>

<svelte:window on:click={handleClickOutside} />

<header>
  <div class="header-content">
    <div class="logo">
      <h2>MyApp</h2>
    </div>

    {#if $auth.user}
      <div class="user-menu">
        <button class="user-button" on:click={toggleDropdown}>
          {#if $auth.user.picture}
            <img src={$auth.user.picture} alt={$auth.user.name} class="user-avatar" />
          {/if}
          <span class="user-name">{$auth.user.name}</span>
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="currentColor"
            class="dropdown-arrow"
            class:rotated={showDropdown}
          >
            <path d="M6 9L1 4h10z"/>
          </svg>
        </button>

        {#if showDropdown}
          <div class="dropdown">
            <div class="dropdown-header">
              <div class="dropdown-user-info">
                <div class="dropdown-name">{$auth.user.name}</div>
                <div class="dropdown-email">{$auth.user.email}</div>
              </div>
            </div>
            <div class="dropdown-divider"></div>
            <button class="dropdown-item logout" on:click={handleLogout}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M3 3h6v2H3v8h6v2H3a2 2 0 01-2-2V5a2 2 0 012-2zm8.5 3.5L13 5l4 4-4 4-1.5-1.5L13 10H6V8h7l-1.5-1.5z"/>
              </svg>
              Logout
            </button>
          </div>
        {/if}
      </div>
    {/if}
  </div>
</header>

<style>
  header {
    background: white;
    border-bottom: 1px solid #e5e7eb;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    position: sticky;
    top: 0;
    z-index: 100;
  }

  .header-content {
    max-width: 1200px;
    margin: 0 auto;
    padding: 1rem 1.5rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .logo h2 {
    margin: 0;
    font-size: 1.5rem;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .user-menu {
    position: relative;
  }

  .user-button {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 9999px;
    padding: 0.5rem 1rem 0.5rem 0.5rem;
    cursor: pointer;
    transition: all 0.2s;
    font-family: inherit;
  }

  .user-button:hover {
    background: #f9fafb;
    border-color: #d1d5db;
  }

  .user-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    object-fit: cover;
  }

  .user-name {
    font-size: 0.875rem;
    font-weight: 500;
    color: #374151;
  }

  .dropdown-arrow {
    transition: transform 0.2s;
    color: #6b7280;
  }

  .dropdown-arrow.rotated {
    transform: rotate(180deg);
  }

  .dropdown {
    position: absolute;
    top: calc(100% + 0.5rem);
    right: 0;
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    min-width: 240px;
    overflow: hidden;
    animation: dropdown-appear 0.2s ease-out;
  }

  @keyframes dropdown-appear {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .dropdown-header {
    padding: 1rem;
  }

  .dropdown-user-info {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .dropdown-name {
    font-weight: 600;
    color: #111827;
    font-size: 0.875rem;
  }

  .dropdown-email {
    font-size: 0.75rem;
    color: #6b7280;
  }

  .dropdown-divider {
    height: 1px;
    background: #e5e7eb;
  }

  .dropdown-item {
    width: 100%;
    padding: 0.75rem 1rem;
    border: none;
    background: white;
    cursor: pointer;
    text-align: left;
    font-family: inherit;
    font-size: 0.875rem;
    color: #374151;
    transition: background 0.15s;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .dropdown-item:hover {
    background: #f9fafb;
  }

  .dropdown-item.logout {
    color: #dc2626;
  }

  .dropdown-item.logout:hover {
    background: #fef2f2;
  }
</style>
