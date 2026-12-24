import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Allow the browser to talk only to this site and the configured Supabase project.
function supabaseOrigin(value) {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' && parsed.hostname.endsWith('.supabase.co') ? parsed.origin : ''
  } catch {
    return ''
  }
}

// Content Security Policy for the built site. Added at build time only,
// because the dev server needs inline scripts for hot reload.
function cspOnBuild(supabase) {
  const connect = ["'self'", supabase].filter(Boolean).join(' ')
  const csp = `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src ${connect}; object-src 'none'; base-uri 'self'; form-action 'self'`
  return {
    name: 'csp-on-build',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' },
    ],
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    plugins: [react(), cspOnBuild(supabaseOrigin(env.VITE_SUPABASE_URL))],
  }
})
