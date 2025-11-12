/**
 * Vite plugin to handle SPA fallback for clean URLs in development
 * All non-API routes will fallback to index.html
 */
export default function spaFallback() {
  return {
    name: 'spa-fallback',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // Skip Vite internal routes (HMR, @vite, @fs, etc.)
        if (
          req.url.startsWith('/@') ||
          req.url.startsWith('/node_modules') ||
          req.url.startsWith('/__')
        ) {
          return next();
        }

        // Skip API routes (they should be proxied to backend)
        if (
          req.url.startsWith('/auth') ||
          req.url.startsWith('/api') ||
          req.url.startsWith('/health') ||
          req.url.startsWith('/protected')
        ) {
          return next();
        }

        // Skip files with extensions (CSS, JS, images, etc.)
        if (req.url.includes('.') && !req.url.endsWith('/')) {
          return next();
        }

        // For all other routes (clean URLs like /dashboard), serve index.html
        // This allows SPA routing to work
        if (!req.url.includes('.') || req.url === '/') {
          req.url = '/';
        }

        next();
      });
    },
  };
}
