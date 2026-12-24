import { createClient } from '@supabase/supabase-js'

// Only the project URL and the PUBLISHABLE (anon) key belong here. Both are
// safe to ship in a website because Row Level Security limits what they can do.
// Never put the secret / service_role key in this app.
const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

function isValidSupabaseUrl(value) {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' && parsed.hostname.endsWith('.supabase.co')
  } catch {
    return false
  }
}

// Refuse to start with a secret key: new-style secret keys start with
// "sb_secret_", and legacy keys are JWTs whose "role" claim says service_role.
function isSecretKey(key) {
  if (typeof key !== 'string') return false
  if (key.startsWith('sb_secret_')) return true
  const parts = key.split('.')
  if (parts.length !== 3) return false
  try {
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')))
    return payload?.role === 'service_role'
  } catch {
    return false
  }
}

const looksLikeSecretKey = isSecretKey(publishableKey)

// Accept only the two publishable formats: "sb_publishable_..." or a legacy
// anon JWT. Anything else (for example a key from another service) is ignored.
function isPublishableKey(key) {
  if (typeof key !== 'string') return false
  if (key.startsWith('sb_publishable_')) return true
  const parts = key.split('.')
  if (parts.length !== 3) return false
  try {
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')))
    return payload?.role === 'anon'
  } catch {
    return false
  }
}

if (publishableKey && !looksLikeSecretKey && !isPublishableKey(publishableKey)) {
  console.warn('VITE_SUPABASE_PUBLISHABLE_KEY is not a Supabase publishable key. Showing built-in FAQs.')
}

if (looksLikeSecretKey) {
  console.error('A Supabase secret key was found in the app settings. Remove it and use the publishable key.')
}

export const supabase =
  isValidSupabaseUrl(url) && isPublishableKey(publishableKey)
    ? createClient(url, publishableKey, { auth: { persistSession: false } })
    : null
