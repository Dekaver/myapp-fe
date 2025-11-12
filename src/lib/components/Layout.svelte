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
    if (showUserDropdown && !event.target.closest('[data-user-menu]')) {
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

<div class="flex h-screen overflow-hidden bg-gray-50">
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
    {#if $auth.user}
      <div class="w-10 h-10">
        {#if $auth.user.picture}
          <img src={$auth.user.picture} alt={$auth.user.name} class="w-10 h-10 rounded-full object-cover" />
        {:else}
          <div class="w-10 h-10 rounded-full bg-gradient-to-r from-purple-600 to-purple-800 text-white flex items-center justify-center font-semibold text-lg">
            {$auth.user.name.charAt(0).toUpperCase()}
          </div>
        {/if}
      </div>
    {/if}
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
          <div class="absolute bottom-20 left-4 right-4 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200">
            <button
              class="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 transition-colors text-left text-sm"
              on:click={handleLogout}
            >
              <span>🚪</span>
              Logout
            </button>
          </div>
        {/if}
      </div>
    {/if}
  </aside>

  <!-- Main Content -->
  <main class="flex-1 overflow-y-auto scrollbar-thin pt-16 md:pt-0">
    <slot></slot>
  </main>
</div>
