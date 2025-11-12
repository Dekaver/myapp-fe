import { writable } from 'svelte/store';

// Create auth store
function createAuthStore() {
  const { subscribe, set, update } = writable({
    user: null,
    loading: true,
    error: null
  });

  return {
    subscribe,
    setUser: (user) => update(state => ({ ...state, user, loading: false })),
    setLoading: (loading) => update(state => ({ ...state, loading })),
    setError: (error) => update(state => ({ ...state, error, loading: false })),
    logout: () => set({ user: null, loading: false, error: null })
  };
}

export const auth = createAuthStore();
