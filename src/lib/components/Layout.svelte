<script>
  import { auth } from '../stores/auth.js';
  import { currentRoute, navigate } from '../router.js';

  let showMobileMenu = false;
  let showUserDropdown = false;

  async function handleLogout() {
    auth.logout();
    showUserDropdown = false;
    showMobileMenu = false;

    try {
      const response = await fetch('/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });

      if (response.redirected) {
        window.location.href = response.url;
      } else if (response.ok) {
        window.location.href = '/';
      }
    } catch (error) {
      console.error('Logout failed:', error);
      window.location.href = '/';
    }
  }

  function toggleMobileMenu() {
    showMobileMenu = !showMobileMenu;
  }

  function toggleUserDropdown() {
    showUserDropdown = !showUserDropdown;
  }

  function closeMobileMenu() {
    showMobileMenu = false;
  }

  function navigateTo(path) {
    navigate(path, true);
    closeMobileMenu();
  }

  // Close dropdowns when clicking outside
  function handleClickOutside(event) {
    if (showUserDropdown && !event.target.closest('.user-menu')) {
      showUserDropdown = false;
    }
  }

  // Menu items
  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/profile', label: 'Profile', icon: '👤' },
    { path: '/settings', label: 'Settings', icon: '⚙️' },
  ];
</script>

<svelte:window on:click={handleClickOutside} />

<div class="layout">
  <!-- Mobile Header -->
  <header class="mobile-header">
    <button class="hamburger" on:click={toggleMobileMenu} aria-label="Toggle menu">
      <span></span>
      <span></span>
      <span></span>
    </button>
    <div class="logo">MyApp</div>
    {#if $auth.user}
      <div class="mobile-user">
        {#if $auth.user.picture}
          <img src={$auth.user.picture} alt={$auth.user.name} class="user-avatar" />
        {:else}
          <div class="user-avatar-placeholder">
            {$auth.user.name.charAt(0).toUpperCase()}
          </div>
        {/if}
      </div>
    {/if}
  </header>

  <!-- Mobile Menu Overlay -->
  {#if showMobileMenu}
    <div class="mobile-overlay" on:click={closeMobileMenu}></div>
    <nav class="mobile-menu" class:show={showMobileMenu}>
      <div class="mobile-menu-header">
        <div class="logo">MyApp</div>
        <button class="close-btn" on:click={closeMobileMenu}>✕</button>
      </div>

      {#if $auth.user}
        <div class="mobile-user-info">
          {#if $auth.user.picture}
            <img src={$auth.user.picture} alt={$auth.user.name} class="profile-pic" />
          {:else}
            <div class="profile-pic-placeholder">
              {$auth.user.name.charAt(0).toUpperCase()}
            </div>
          {/if}
          <div class="user-details">
            <div class="user-name">{$auth.user.name}</div>
            <div class="user-email">{$auth.user.email}</div>
          </div>
        </div>
      {/if}

      <div class="menu-items">
        {#each menuItems as item}
          <button
            class="menu-item"
            class:active={$currentRoute === item.path}
            on:click={() => navigateTo(item.path)}
          >
            <span class="menu-icon">{item.icon}</span>
            <span class="menu-label">{item.label}</span>
          </button>
        {/each}
      </div>

      <div class="mobile-menu-footer">
        <button class="logout-btn" on:click={handleLogout}>
          <span>🚪</span>
          Logout
        </button>
      </div>
    </nav>
  {/if}

  <!-- Desktop Sidebar -->
  <aside class="sidebar">
    <div class="sidebar-header">
      <h1 class="logo">MyApp</h1>
    </div>

    <nav class="sidebar-nav">
      {#each menuItems as item}
        <button
          class="nav-item"
          class:active={$currentRoute === item.path}
          on:click={() => navigateTo(item.path)}
        >
          <span class="nav-icon">{item.icon}</span>
          <span class="nav-label">{item.label}</span>
        </button>
      {/each}
    </nav>

    {#if $auth.user}
      <div class="sidebar-footer">
        <div class="user-menu">
          <button class="user-button" on:click={toggleUserDropdown}>
            {#if $auth.user.picture}
              <img src={$auth.user.picture} alt={$auth.user.name} class="user-avatar" />
            {:else}
              <div class="user-avatar-placeholder">
                {$auth.user.name.charAt(0).toUpperCase()}
              </div>
            {/if}
            <div class="user-info">
              <div class="user-name">{$auth.user.name}</div>
              <div class="user-email">{$auth.user.email}</div>
            </div>
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="currentColor"
              class="dropdown-arrow"
              class:rotated={showUserDropdown}
            >
              <path d="M6 9L1 4h10z"/>
            </svg>
          </button>

          {#if showUserDropdown}
            <div class="user-dropdown">
              <button class="dropdown-item" on:click={handleLogout}>
                <span>🚪</span>
                Logout
              </button>
            </div>
          {/if}
        </div>
      </div>
    {/if}
  </aside>

  <!-- Main Content -->
  <main class="main-content">
    <slot></slot>
  </main>
</div>

<style>
  :global(html, body) {
    height: 100%;
    margin: 0;
    padding: 0;
    overflow: hidden;
  }

  .layout {
    display: flex;
    height: 100vh;
    overflow: hidden;
    background: #f9fafb;
  }

  /* Mobile Header */
  .mobile-header {
    display: none;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 60px;
    background: white;
    border-bottom: 1px solid #e5e7eb;
    padding: 0 1rem;
    align-items: center;
    justify-content: space-between;
    z-index: 100;
  }

  .hamburger {
    display: flex;
    flex-direction: column;
    gap: 4px;
    background: none;
    border: none;
    cursor: pointer;
    padding: 8px;
  }

  .hamburger span {
    display: block;
    width: 24px;
    height: 3px;
    background: #374151;
    border-radius: 2px;
    transition: all 0.3s;
  }

  .logo {
    font-size: 1.5rem;
    font-weight: 700;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .mobile-user {
    width: 40px;
    height: 40px;
  }

  .user-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
  }

  .user-avatar-placeholder {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: 1.125rem;
  }

  /* Mobile Menu */
  .mobile-overlay {
    display: none;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 200;
  }

  .mobile-menu {
    display: none;
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    width: 280px;
    background: white;
    z-index: 201;
    flex-direction: column;
    transform: translateX(-100%);
    transition: transform 0.3s ease;
  }

  .mobile-menu.show {
    transform: translateX(0);
  }

  .mobile-menu-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    border-bottom: 1px solid #e5e7eb;
  }

  .close-btn {
    background: none;
    border: none;
    font-size: 1.5rem;
    cursor: pointer;
    color: #6b7280;
    padding: 0.5rem;
  }

  .mobile-user-info {
    display: flex;
    gap: 1rem;
    padding: 1.5rem 1rem;
    border-bottom: 1px solid #e5e7eb;
    align-items: center;
  }

  .profile-pic {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    object-fit: cover;
  }

  .profile-pic-placeholder {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: 1.5rem;
  }

  .user-details {
    flex: 1;
    min-width: 0;
  }

  .user-name {
    font-weight: 600;
    color: #111827;
    font-size: 0.9375rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .user-email {
    font-size: 0.8125rem;
    color: #6b7280;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .menu-items {
    flex: 1;
    overflow-y: auto;
    padding: 0.5rem 0;
  }

  .menu-item {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem 1.5rem;
    background: none;
    border: none;
    cursor: pointer;
    font-family: inherit;
    font-size: 0.9375rem;
    color: #6b7280;
    transition: all 0.2s;
    text-align: left;
  }

  .menu-item:hover {
    background: #f9fafb;
    color: #111827;
  }

  .menu-item.active {
    background: #ede9fe;
    color: #667eea;
    font-weight: 600;
  }

  .menu-icon {
    font-size: 1.25rem;
  }

  .mobile-menu-footer {
    padding: 1rem;
    border-top: 1px solid #e5e7eb;
  }

  .logout-btn {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    background: none;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    cursor: pointer;
    font-family: inherit;
    color: #dc2626;
    transition: all 0.2s;
  }

  .logout-btn:hover {
    background: #fef2f2;
    border-color: #fecaca;
  }

  /* Desktop Sidebar */
  .sidebar {
    width: 260px;
    background: white;
    border-right: 1px solid #e5e7eb;
    display: flex;
    flex-direction: column;
    height: 100vh;
    flex-shrink: 0;
  }

  .sidebar-header {
    padding: 1.5rem;
    border-bottom: 1px solid #e5e7eb;
  }

  .sidebar-header h1 {
    margin: 0;
    font-size: 1.75rem;
  }

  .sidebar-nav {
    flex: 1;
    overflow-y: auto;
    padding: 1rem 0.5rem;
  }

  .nav-item {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    background: none;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-family: inherit;
    font-size: 0.9375rem;
    color: #6b7280;
    transition: all 0.2s;
    text-align: left;
    margin-bottom: 0.25rem;
  }

  .nav-item:hover {
    background: #f9fafb;
    color: #111827;
  }

  .nav-item.active {
    background: #ede9fe;
    color: #667eea;
    font-weight: 600;
  }

  .nav-icon {
    font-size: 1.25rem;
  }

  .sidebar-footer {
    padding: 1rem;
    border-top: 1px solid #e5e7eb;
  }

  .user-menu {
    position: relative;
  }

  .user-button {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem;
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s;
    font-family: inherit;
  }

  .user-button:hover {
    background: #f3f4f6;
    border-color: #d1d5db;
  }

  .user-info {
    flex: 1;
    min-width: 0;
    text-align: left;
  }

  .user-info .user-name {
    font-size: 0.875rem;
    font-weight: 600;
    color: #111827;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .user-info .user-email {
    font-size: 0.75rem;
    color: #6b7280;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .dropdown-arrow {
    transition: transform 0.2s;
    color: #6b7280;
    flex-shrink: 0;
  }

  .dropdown-arrow.rotated {
    transform: rotate(180deg);
  }

  .user-dropdown {
    position: absolute;
    bottom: calc(100% + 0.5rem);
    left: 0;
    right: 0;
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    overflow: hidden;
    animation: dropdown-appear 0.2s ease-out;
  }

  @keyframes dropdown-appear {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .dropdown-item {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    background: none;
    border: none;
    cursor: pointer;
    font-family: inherit;
    font-size: 0.875rem;
    color: #dc2626;
    transition: background 0.15s;
    text-align: left;
  }

  .dropdown-item:hover {
    background: #fef2f2;
  }

  /* Main Content */
  .main-content {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
  }

  /* Mobile Responsive */
  @media (max-width: 768px) {
    .mobile-header {
      display: flex;
    }

    .mobile-overlay {
      display: block;
    }

    .mobile-menu {
      display: flex;
    }

    .sidebar {
      display: none;
    }

    .main-content {
      padding-top: 60px;
    }

    .layout {
      flex-direction: column;
    }
  }
</style>
