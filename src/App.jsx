import { useCallback, useEffect, useRef, useState } from 'react'
import { GREETING, MAX_MESSAGE_LENGTH, findReply } from './demoData.js'
import { useFaqs } from './useFaqs.js'
import Snow from './Snow.jsx'
import Celebration from './Celebration.jsx'
import Bonfire from './Bonfire.jsx'
import './App.css'

let nextId = 1

const SOURCE_LABELS = {
  loading: 'Loading FAQs…',
  supabase: 'FAQs from Supabase',
  local: 'Built-in FAQs',
}

function App() {
  const [messages, setMessages] = useState([
    { id: nextId++, from: 'bot', text: GREETING },
  ])
  const [draft, setDraft] = useState('')
  const { faqs, source } = useFaqs()
  const listRef = useRef(null)
  const [celebration, setCelebration] = useState(0)
  const endCelebration = useCallback(() => setCelebration(0), [])

  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [messages])

  function send(rawText) {
    const text = rawText.trim().slice(0, MAX_MESSAGE_LENGTH)
    if (!text) return
    setMessages((current) => [
      ...current,
      { id: nextId++, from: 'user', text },
      { id: nextId++, from: 'bot', text: findReply(text, faqs) },
    ])
    setDraft('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!draft.trim()) return
    send(draft)
    setCelebration(Date.now())
  }

  return (
    <>
    <Snow />
    <Celebration runId={celebration} onDone={endCelebration} />
    <div className="page">
      <header className="header">
        <span className="logo">Sahaay</span>
        <div className="badges">
          <span className={`source-badge ${source}`}>{SOURCE_LABELS[source]}</span>
          <span className="demo-badge">Demo data</span>
        </div>
      </header>

      <main>
        <section className="hero">
          <h1>Warm help on cold nights</h1>
          <p>
            Sahaay is a customer-support demo for a fictional online store. Pick a
            common question or type your own.
          </p>
        </section>

        <section className="faqs" aria-label="Common questions">
          {faqs.slice(0, 6).map((faq) => (
            <button key={faq.id} className="faq-card" onClick={() => send(faq.question)}>
              <strong>{faq.title}</strong>
              {faq.question !== faq.title && <span>{faq.question}</span>}
            </button>
          ))}
        </section>

        <section className="chat" aria-label="Support chat">
          <ul className="messages" ref={listRef} aria-live="polite">
            {messages.map((m) => (
              <li key={m.id} className={`bubble ${m.from}`}>
                {m.text}
              </li>
            ))}
          </ul>

          <form className="composer" onSubmit={handleSubmit}>
            <label htmlFor="message" className="visually-hidden">
              Your message
            </label>
            <input
              id="message"
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={MAX_MESSAGE_LENGTH}
              placeholder="Type your question…"
              autoComplete="off"
            />
            <button type="submit" disabled={!draft.trim()}>
              Send
            </button>
          </form>
        </section>
      </main>

      <Bonfire />

      <footer className="footer">
        All names, orders and answers on this page are made up for teaching.
      </footer>
    </div>
    </>
  )
}

export default App
