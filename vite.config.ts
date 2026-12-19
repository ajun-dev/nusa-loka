import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type HtmlTagDescriptor, type Plugin } from 'vite';

const PRODUCTION_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

const DEV_HMR_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self' ws: wss:",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

function createSecurityAndSeoPlugin(
  mode: string,
  googleSiteVerification: string | undefined,
): Plugin {
  const isDev = mode === 'development';

  return {
    name: 'nusa-loka-csp-and-gsc',
    transformIndexHtml(html) {
      const tags: HtmlTagDescriptor[] = [];

      if (googleSiteVerification !== undefined && googleSiteVerification.trim().length > 0) {
        tags.push({
          tag: 'meta',
          attrs: {
            name: 'google-site-verification',
            content: googleSiteVerification.trim(),
          },
          injectTo: 'head',
        });
      }

      // Relax CSP exclusively for Vite HMR during local development; production keeps strict script-src 'self'.
      const updatedHtml = html.replace('__NUSA_LOKA_CSP__', isDev ? DEV_HMR_CSP : PRODUCTION_CSP);

      return {
        html: updatedHtml,
        tags,
      };
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');

  return {
    plugins: [
      react(),
      tailwindcss(),
      createSecurityAndSeoPlugin(mode, env.VITE_GOOGLE_SITE_VERIFICATION),
    ],
    server: {
      port: 5173,
      strictPort: true,
    },
  };
});
