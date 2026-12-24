import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient.js'
import { FAQS as LOCAL_FAQS } from './demoData.js'

const MAX_ROWS = 20
const MAX_QUESTION = 300
const MAX_ANSWER = 2000

// Database rows are treated as untrusted: keep only the expected fields,
// check their types and cap their length. React renders them as plain text.
function toFaq(row) {
  if (!row || typeof row.question !== 'string' || typeof row.answer !== 'string') return null
  const question = row.question.trim().slice(0, MAX_QUESTION)
  const answer = row.answer.trim().slice(0, MAX_ANSWER)
  if (!question || !answer) return null
  return { id: `db-${String(row.id)}`, title: question, question, answer }
}

// Loads published FAQs from Supabase. Falls back to the built-in demo data
// when Supabase is not configured or cannot be reached.
export function useFaqs() {
  const [state, setState] = useState({ faqs: LOCAL_FAQS, source: supabase ? 'loading' : 'local' })

  useEffect(() => {
    if (!supabase) return
    let cancelled = false

    supabase
      .from('faq_entries')
      .select('id, question, answer')
      .eq('is_published', true)
      .order('id', { ascending: true })
      .limit(MAX_ROWS)
      .then(({ data, error }) => {
        if (cancelled) return
        const faqs = error || !Array.isArray(data) ? [] : data.map(toFaq).filter(Boolean)
        if (error) console.warn('Could not load FAQs from Supabase; showing built-in demo data.')
        setState(faqs.length ? { faqs, source: 'supabase' } : { faqs: LOCAL_FAQS, source: 'local' })
      })

    return () => {
      cancelled = true
    }
  }, [])

  return state
}
