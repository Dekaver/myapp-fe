<script>
  import { auth } from '../stores/auth.js';
  import { currentRoute, navigate } from '../router.js';

  let showMobileMenu = false;
  let showUserDropdown = false;
  let showNotifications = false;

  // Sample notifications
  let notifications = [
    { id: 1, title: 'Welcome!', message: 'Welcome to MyApp', time: '5m ago', read: false },
    { id: 2, title: 'Profile Updated', message: 'Your profile has been updated successfully', time: '1h ago', read: false },
    { id: 3, title: 'New Feature', message: 'Check out our new dashboard', time: '2h ago', read: true },
  ];

  $: unreadCount = notifications.filter(n => !n.read).length;

  async function handleLogout() {
    auth.logout();
    showUserDropdown = false;
    showMobileMenu = false;
    showNotifications = false;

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
    showNotifications = false;
    showUserDropdown = false;
  }

  function toggleUserDropdown() {
    showUserDropdown = !showUserDropdown;
    showNotifications = false;
  }

  function toggleNotifications() {
    showNotifications = !showNotifications;
    showUserDropdown = false;
  }

  function closeMobileMenu() {
    showMobileMenu = false;
  }

  function navigateTo(path) {
    navigate(path, true);
    closeMobileMenu();
  }

  function markAsRead(id) {
    notifications = notifications.map(n =>
      n.id === id ? { ...n, read: true } : n
    );
  }

  function markAllAsRead() {
    notifications = notifications.map(n => ({ ...n, read: true }));
  }

  // Close dropdowns when clicking outside
  function handleClickOutside(event) {
    if (showUserDropdown && !event.target.closest('[data-user-menu]')) {
      showUserDropdown = false;
    }
    if (showNotifications && !event.target.closest('[data-notifications]')) {
      showNotifications = false;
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

<div class="flex h-screen overflow-hidden bg-gray-50">
  <!-- Desktop Top Bar -->
  <header class="hidden md:flex fixed top-0 left-64 right-0 h-16 bg-white border-b border-gray-200 px-6 items-center justify-between z-40">
    <div class="flex items-center gap-4">
      <h2 class="text-xl font-semibold text-gray-900">
        {#if $currentRoute === '/dashboard'}
          Dashboard
        {:else if $currentRoute === '/profile'}
          Profile
        {:else if $currentRoute === '/settings'}
          Settings
        {:else}
          MyApp
        {/if}
      </h2>
    </div>

    <div class="flex items-center gap-4">
      <!-- Notifications -->
      <div class="relative" data-notifications>
        <button
          class="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          on:click={toggleNotifications}
          aria-label="Notifications"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          {#if unreadCount > 0}
            <span class="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
              {unreadCount}
            </span>
          {/if}
        </button>

        {#if showNotifications}
          <div class="notification-popup absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden z-50">
            <div class="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <h3 class="font-semibold text-gray-900">Notifications</h3>
              {#if unreadCount > 0}
                <button
                  class="text-xs text-purple-600 hover:text-purple-800 font-medium"
                  on:click={markAllAsRead}
                >
                  Mark all as read
                </button>
              {/if}
            </div>
            <div class="max-h-96 overflow-y-auto">
              {#if notifications.length === 0}
                <div class="px-4 py-8 text-center text-gray-500 text-sm">
                  No notifications
                </div>
              {:else}
                {#each notifications as notification}
                  <button
                    class="w-full px-4 py-3 hover:bg-gray-50 transition-colors text-left border-b border-gray-100 last:border-b-0 {!notification.read ? 'bg-purple-50' : ''}"
                    on:click={() => markAsRead(notification.id)}
                  >
                    <div class="flex items-start gap-3">
                      <div class="flex-shrink-0 w-2 h-2 mt-2 rounded-full {!notification.read ? 'bg-purple-600' : 'bg-transparent'}"></div>
                      <div class="flex-1 min-w-0">
                        <p class="text-sm font-medium text-gray-900 mb-1">{notification.title}</p>
                        <p class="text-sm text-gray-600 mb-1">{notification.message}</p>
                        <p class="text-xs text-gray-500">{notification.time}</p>
                      </div>
                    </div>
                  </button>
                {/each}
              {/if}
            </div>
          </div>
        {/if}
      </div>

      <!-- User Avatar -->
      {#if $auth.user}
        <div class="flex items-center gap-3">
          {#if $auth.user.picture}
            <img src={$auth.user.picture} alt={$auth.user.name} class="w-10 h-10 rounded-full object-cover ring-2 ring-gray-200" />
          {:else}
            <div class="w-10 h-10 rounded-full bg-gradient-to-r from-purple-600 to-purple-800 text-white flex items-center justify-center font-semibold ring-2 ring-gray-200">
              {$auth.user.name.charAt(0).toUpperCase()}
            </div>
          {/if}
        </div>
      {/if}
    </div>
  </header>

  <!-- Mobile Header -->
  <header class="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 px-4 flex items-center justify-between z-50 md:hidden">
    <button
      class="flex flex-col gap-1 p-2"
      on:click={toggleMobileMenu}
      aria-label="Toggle menu"
    >
      <span class="block w-6 h-0.5 bg-gray-700 transition-all"></span>
      <span class="block w-6 h-0.5 bg-gray-700 transition-all"></span>
      <span class="block w-6 h-0.5 bg-gray-700 transition-all"></span>
    </button>
    <h1 class="text-xl font-bold gradient-text">MyApp</h1>

    <div class="flex items-center gap-2">
      <!-- Mobile Notifications -->
      <div class="relative" data-notifications>
        <button
          class="relative p-2 text-gray-600"
          on:click={toggleNotifications}
          aria-label="Notifications"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          {#if unreadCount > 0}
            <span class="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
              {unreadCount}
            </span>
          {/if}
        </button>

        {#if showNotifications}
          <div class="notification-popup fixed inset-x-4 top-20 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden z-50 max-w-md mx-auto">
            <div class="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <h3 class="font-semibold text-gray-900">Notifications</h3>
              {#if unreadCount > 0}
                <button
                  class="text-xs text-purple-600 hover:text-purple-800 font-medium"
                  on:click={markAllAsRead}
                >
                  Mark all as read
                </button>
              {/if}
            </div>
            <div class="max-h-80 overflow-y-auto">
              {#if notifications.length === 0}
                <div class="px-4 py-8 text-center text-gray-500 text-sm">
                  No notifications
                </div>
              {:else}
                {#each notifications as notification}
                  <button
                    class="w-full px-4 py-3 hover:bg-gray-50 transition-colors text-left border-b border-gray-100 last:border-b-0 {!notification.read ? 'bg-purple-50' : ''}"
                    on:click={() => markAsRead(notification.id)}
                  >
                    <div class="flex items-start gap-3">
                      <div class="flex-shrink-0 w-2 h-2 mt-2 rounded-full {!notification.read ? 'bg-purple-600' : 'bg-transparent'}"></div>
                      <div class="flex-1 min-w-0">
                        <p class="text-sm font-medium text-gray-900 mb-1">{notification.title}</p>
                        <p class="text-sm text-gray-600 mb-1">{notification.message}</p>
                        <p class="text-xs text-gray-500">{notification.time}</p>
                      </div>
                    </div>
                  </button>
                {/each}
              {/if}
            </div>
          </div>
        {/if}
      </div>
    </div>
  </header>

  <!-- Mobile Menu Overlay -->
  {#if showMobileMenu}
    <div class="fixed inset-0 bg-black bg-opacity-50 z-[100] md:hidden" on:click={closeMobileMenu}></div>
    <nav class="fixed top-0 left-0 bottom-0 w-72 bg-white z-[101] flex flex-col transition-transform duration-300 md:hidden {showMobileMenu ? 'translate-x-0' : '-translate-x-full'}">
      <div class="flex justify-between items-center p-4 border-b border-gray-200">
        <h1 class="text-xl font-bold gradient-text">MyApp</h1>
        <button class="text-2xl text-gray-600 p-2" on:click={closeMobileMenu}>✕</button>
      </div>

      {#if $auth.user}
        <div class="flex gap-4 p-6 border-b border-gray-200 items-center">
          {#if $auth.user.picture}
            <img src={$auth.user.picture} alt={$auth.user.name} class="w-12 h-12 rounded-full object-cover" />
          {:else}
            <div class="w-12 h-12 rounded-full bg-gradient-to-r from-purple-600 to-purple-800 text-white flex items-center justify-center font-semibold text-xl">
              {$auth.user.name.charAt(0).toUpperCase()}
            </div>
          {/if}
          <div class="flex-1 min-w-0">
            <div class="font-semibold text-gray-900 text-sm truncate">{$auth.user.name}</div>
            <div class="text-xs text-gray-600 truncate">{$auth.user.email}</div>
          </div>
        </div>
      {/if}

      <div class="flex-1 overflow-y-auto py-2">
        {#each menuItems as item}
          <button
            class="w-full flex items-center gap-4 px-6 py-4 text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors text-left {$currentRoute === item.path ? 'bg-purple-50 text-purple-700 font-semibold' : ''}"
            on:click={() => navigateTo(item.path)}
          >
            <span class="text-xl">{item.icon}</span>
            <span class="text-sm">{item.label}</span>
          </button>
        {/each}
      </div>

      <div class="p-4 border-t border-gray-200">
        <button
          class="w-full flex items-center gap-3 px-4 py-3 border border-gray-200 rounded-lg text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors"
          on:click={handleLogout}
        >
          <span>🚪</span>
          Logout
        </button>
      </div>
    </nav>
  {/if}

  <!-- Desktop Sidebar -->
  <aside class="hidden md:flex md:flex-col w-64 bg-white border-r border-gray-200 h-screen flex-shrink-0">
    <div class="p-6 border-b border-gray-200">
      <h1 class="text-2xl font-bold gradient-text">MyApp</h1>
    </div>

    <nav class="flex-1 overflow-y-auto scrollbar-thin p-2">
      {#each menuItems as item}
        <button
          class="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors text-left mb-1 {$currentRoute === item.path ? 'bg-purple-50 text-purple-700 font-semibold' : ''}"
          on:click={() => navigateTo(item.path)}
        >
          <span class="text-xl">{item.icon}</span>
          <span class="text-sm">{item.label}</span>
        </button>
      {/each}
    </nav>

    {#if $auth.user}
      <div class="p-4 border-t border-gray-200" data-user-menu>
        <button
          class="w-full flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 hover:border-gray-300 transition-colors"
          on:click={toggleUserDropdown}
        >
          {#if $auth.user.picture}
            <img src={$auth.user.picture} alt={$auth.user.name} class="w-10 h-10 rounded-full object-cover" />
          {:else}
            <div class="w-10 h-10 rounded-full bg-gradient-to-r from-purple-600 to-purple-800 text-white flex items-center justify-center font-semibold">
              {$auth.user.name.charAt(0).toUpperCase()}
            </div>
          {/if}
          <div class="flex-1 min-w-0 text-left">
            <div class="text-sm font-semibold text-gray-900 truncate">{$auth.user.name}</div>
            <div class="text-xs text-gray-600 truncate">{$auth.user.email}</div>
          </div>
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="currentColor"
            class="text-gray-600 transition-transform {showUserDropdown ? 'rotate-180' : ''}"
          >
            <path d="M6 9L1 4h10z"/>
          </svg>
        </button>

        {#if showUserDropdown}
          <div class="logout-popup absolute bottom-20 left-4 right-4 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden z-50">
            <button
              class="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 transition-colors text-left text-sm"
              on:click={handleLogout}
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout
            </button>
          </div>
        {/if}
      </div>
    {/if}
  </aside>

  <!-- Main Content -->
  <main class="flex-1 overflow-y-auto scrollbar-thin pt-16 md:pt-16">
    <slot></slot>
  </main>
</div>

<style>
  .logout-popup {
    animation: slideUp 0.2s ease-out;
  }

  .notification-popup {
    animation: slideDown 0.2s ease-out;
  }

  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .gradient-text {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  /* Custom scrollbar for main content */
  .scrollbar-thin::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  .scrollbar-thin::-webkit-scrollbar-track {
    background: transparent;
  }

  .scrollbar-thin::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 4px;
  }

  .scrollbar-thin::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }
</style>
