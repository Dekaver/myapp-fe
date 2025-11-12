import { writable } from 'svelte/store';

// Store for current route
export const currentRoute = writable(window.location.pathname);

// Navigate to a new route
export function navigate(path, replace = false) {
  if (replace) {
    window.history.replaceState({}, '', path);
  } else {
    window.history.pushState({}, '', path);
  }
  currentRoute.set(path);
}

// Handle browser back/forward buttons
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    currentRoute.set(window.location.pathname);
  });
}

// Initialize route on load
if (typeof window !== 'undefined') {
  currentRoute.set(window.location.pathname);
}
