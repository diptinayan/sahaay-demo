// Fictional demo data only. No real customers, orders or companies.

export const FAQS = [
  {
    id: 'track',
    title: 'Track my order',
    question: 'Where is my order?',
    keywords: ['track', 'where', 'order', 'status', 'delivery'],
    answer:
      'Demo order SH-1024 left our Pune warehouse yesterday and should arrive in 2 to 3 days. You can track it from My Orders.',
  },
  {
    id: 'address',
    title: 'Change delivery address',
    question: 'How do I change my delivery address?',
    keywords: ['address', 'change', 'move', 'location'],
    answer:
      'You can change the address until the order is packed. Open My Orders, choose the order and tap Edit address.',
  },
  {
    id: 'refund',
    title: 'Request a refund',
    question: 'How do I get a refund?',
    keywords: ['refund', 'return', 'money', 'cancel'],
    answer:
      'Refunds go back to the original payment method within 5 to 7 working days after we receive the returned item.',
  },
]

export const GREETING =
  'Hi, I am the Sahaay demo assistant. Ask about orders, addresses or refunds, or tap a question below.'

export const FALLBACK =
  'Sorry, this demo only knows about orders, addresses and refunds. A support agent would pick this up in the real app.'

export const MAX_MESSAGE_LENGTH = 300

const STOP_WORDS = new Set(['what', 'where', 'when', 'which', 'with', 'from', 'that', 'this', 'your', 'have', 'does'])

// FAQs from the database have no keyword list, so use the longer words of the question.
function keywordsFor(faq) {
  if (Array.isArray(faq.keywords)) return faq.keywords
  return faq.question
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 3 && !STOP_WORDS.has(w))
}

// Picks a canned answer by keyword. Input is length-capped by the caller.
export function findReply(text, faqs = FAQS) {
  const words = text.toLowerCase()
  const match = faqs.find((faq) => keywordsFor(faq).some((k) => words.includes(k)))
  return match ? match.answer : FALLBACK
}
