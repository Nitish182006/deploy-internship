const DEMO_USER_KEY = 'scholarhub_demo_user'
const DEMO_REGISTERED_USERS_KEY = 'scholarhub_registered_users'
const DEMO_STUDENTS_KEY = 'scholarhub_demo_students'
const DEMO_DOCS_KEY = 'scholarhub_demo_documents'
const DEMO_CONVOS_KEY = 'scholarhub_demo_conversations'

const DEMO_ACCOUNTS = [
  {
    email: 'admin@scholarhub.com',
    password: 'Admin123!',
    user: {
      id: 'demo-admin',
      name: 'Admin User',
      email: 'admin@scholarhub.com',
      role: 'admin',
    },
  },
  {
    email: 'student@scholarhub.com',
    password: 'Student123!',
    user: {
      id: 'demo-student',
      name: 'Student User',
      email: 'student@scholarhub.com',
      role: 'student',
    },
  },
]

const DEFAULT_DEMO_STUDENTS = [
  {
    id: 1,
    name: 'Aarav Sharma',
    username: 'aarav.sharma',
    email: 'aarav.sharma@scholarhub.edu',
    phone: '+91 98765 43210',
    address: { city: 'Bengaluru' },
    company: { name: 'Computer Science' },
    website: 'scholarhub.edu/aarav',
  },
  {
    id: 2,
    name: 'Meera Nair',
    username: 'meera.nair',
    email: 'meera.nair@scholarhub.edu',
    phone: '+91 98450 11223',
    address: { city: 'Kochi' },
    company: { name: 'Data Science' },
    website: 'scholarhub.edu/meera',
  },
  {
    id: 3,
    name: 'Rohan Verma',
    username: 'rohan.verma',
    email: 'rohan.verma@scholarhub.edu',
    phone: '+91 99100 55667',
    address: { city: 'Delhi' },
    company: { name: 'Artificial Intelligence' },
    website: 'scholarhub.edu/rohan',
  },
  {
    id: 4,
    name: 'Priya Iyer',
    username: 'priya.iyer',
    email: 'priya.iyer@scholarhub.edu',
    phone: '+91 97890 33445',
    address: { city: 'Chennai' },
    company: { name: 'Information Technology' },
    website: 'scholarhub.edu/priya',
  },
  {
    id: 5,
    name: 'Kabir Patel',
    username: 'kabir.patel',
    email: 'kabir.patel@scholarhub.edu',
    phone: '+91 98250 77889',
    address: { city: 'Ahmedabad' },
    company: { name: 'Electronics & Comm.' },
    website: 'scholarhub.edu/kabir',
  },
  {
    id: 6,
    name: 'Ananya Rao',
    username: 'ananya.rao',
    email: 'ananya.rao@scholarhub.edu',
    phone: '+91 96630 99001',
    address: { city: 'Hyderabad' },
    company: { name: 'Cybersecurity' },
    website: 'scholarhub.edu/ananya',
  },
]

export function isJsonResponse(response) {
  const contentType = response.headers.get('content-type') || ''
  return contentType.includes('application/json')
}

export function getDemoUser() {
  try {
    const raw = localStorage.getItem(DEMO_USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function getRegisteredUsers() {
  try {
    const raw = localStorage.getItem(DEMO_REGISTERED_USERS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function registerDemoUser({ name, email, password }) {
  const normalizedName = String(name || '').trim()
  const normalizedEmail = String(email || '').trim().toLowerCase()
  if (normalizedName.length < 2) {
    throw new Error('Please enter your full name (at least 2 characters).')
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error('Please enter a valid email address.')
  }
  if (String(password || '').length < 6) {
    throw new Error('Password must be at least 6 characters.')
  }

  const existing = getRegisteredUsers()
  if (
    existing.some((account) => account.email === normalizedEmail) ||
    DEMO_ACCOUNTS.some((account) => account.email === normalizedEmail)
  ) {
    throw new Error('An account with this email already exists.')
  }

  const user = {
    id: `user-${Date.now()}`,
    name: normalizedName,
    email: normalizedEmail,
    role: 'student',
  }
  const updated = [...existing, { email: normalizedEmail, password, user }]
  try {
    localStorage.setItem(DEMO_REGISTERED_USERS_KEY, JSON.stringify(updated))
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user))
  } catch {
    // Ignore storage quota errors in restricted browsing contexts.
  }
  return user
}

export function findRegisteredDemoUser(email, password) {
  const normalizedEmail = String(email || '').trim().toLowerCase()
  const match = getRegisteredUsers().find(
    (account) =>
      account.email === normalizedEmail && account.password === password,
  )
  if (!match) return null
  try {
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(match.user))
  } catch {
    // Ignore storage errors.
  }
  return match.user
}

export function demoLogin(email, password) {
  const normalizedEmail = String(email || '').trim().toLowerCase()
  const registeredUser = findRegisteredDemoUser(normalizedEmail, password)
  if (registeredUser) return registeredUser

  const match = DEMO_ACCOUNTS.find(
    (account) =>
      account.email === normalizedEmail && account.password === password,
  )
  if (!match) {
    throw new Error('Invalid email or password.')
  }
  try {
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(match.user))
  } catch {
    // Ignore storage quota errors in restricted browsing contexts.
  }
  return match.user
}

export function clearDemoUser() {
  try {
    localStorage.removeItem(DEMO_USER_KEY)
  } catch {
    // Ignore storage errors.
  }
}

export function getDemoStudents() {
  try {
    const raw = localStorage.getItem(DEMO_STUDENTS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
    localStorage.setItem(
      DEMO_STUDENTS_KEY,
      JSON.stringify(DEFAULT_DEMO_STUDENTS),
    )
    return DEFAULT_DEMO_STUDENTS
  } catch {
    return DEFAULT_DEMO_STUDENTS
  }
}

export function addDemoStudent(student) {
  const current = getDemoStudents()
  const nextId =
    current.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
  const created = {
    ...student,
    id: nextId,
    username:
      student.username ||
      student.email?.split('@')[0] ||
      `student.${nextId}`,
    address: student.address || { city: student.city || 'Campus' },
    company: student.company || { name: student.department || 'General Studies' },
    isLocal: true,
  }
  const updated = [created, ...current]
  try {
    localStorage.setItem(DEMO_STUDENTS_KEY, JSON.stringify(updated))
  } catch {
    // Ignore storage errors.
  }
  return created
}

export function deleteDemoStudent(studentId) {
  const updated = getDemoStudents().filter(
    (student) => student.id !== studentId,
  )
  try {
    localStorage.setItem(DEMO_STUDENTS_KEY, JSON.stringify(updated))
  } catch {
    // Ignore storage errors.
  }
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota errors in restricted browsing contexts.
  }
}

function chunkText(text, chunkSize = 420) {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim()
  if (!cleaned) return []
  const chunks = []
  for (let i = 0; i < cleaned.length; i += chunkSize) {
    chunks.push(cleaned.slice(i, i + chunkSize))
  }
  return chunks.slice(0, 30)
}

export function getDemoDocuments() {
  const docs = readJson(DEMO_DOCS_KEY, [])
  return Array.isArray(docs) ? docs : []
}

export async function addDemoDocument(file) {
  let extractedText = ''
  const lowerName = (file?.name || '').toLowerCase()
  if (
    lowerName.endsWith('.txt') ||
    lowerName.endsWith('.md') ||
    file?.type?.startsWith('text/')
  ) {
    extractedText = await file.text().catch(() => '')
  }

  const chunks = chunkText(extractedText)
  const doc = {
    id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: file.name,
    status: 'ready',
    chunks: chunks.length || 1,
    chunkTexts: chunks.length
      ? chunks
      : [`Uploaded file: ${file.name} (${Math.max(1, Math.round((file.size || 0) / 1024))} KB).`],
    uploadedAt: new Date().toISOString(),
  }
  const updated = [...getDemoDocuments(), doc]
  writeJson(DEMO_DOCS_KEY, updated)
  return doc
}

export function deleteDemoDocument(documentId) {
  const updated = getDemoDocuments().filter((doc) => doc.id !== documentId)
  writeJson(DEMO_DOCS_KEY, updated)
}

export function getDemoConversations() {
  const convos = readJson(DEMO_CONVOS_KEY, [])
  return Array.isArray(convos) ? convos : []
}

export function createDemoConversation(title = 'New conversation') {
  const convo = {
    id: `conv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    messages: [],
    createdAt: new Date().toISOString(),
  }
  const updated = [convo, ...getDemoConversations()]
  writeJson(DEMO_CONVOS_KEY, updated)
  return convo
}

export function renameDemoConversation(id, title) {
  let updatedConvo = null
  const updated = getDemoConversations().map((item) => {
    if (item.id === id) {
      updatedConvo = { ...item, title: title.trim() }
      return updatedConvo
    }
    return item
  })
  writeJson(DEMO_CONVOS_KEY, updated)
  return updatedConvo
}

export function deleteDemoConversation(id) {
  const updated = getDemoConversations().filter((item) => item.id !== id)
  writeJson(DEMO_CONVOS_KEY, updated)
}

function searchDemoDocuments(query) {
  const docs = getDemoDocuments()
  if (!docs.length) return []

  const keywords = String(query || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 2)

  const scored = []
  for (const doc of docs) {
    const texts = doc.chunkTexts || []
    texts.forEach((text, index) => {
      const lower = text.toLowerCase()
      const score = keywords.reduce(
        (sum, word) => sum + (lower.includes(word) ? 1 : 0),
        0,
      )
      scored.push({
        name: doc.name,
        page: index + 1,
        text,
        score,
      })
    })
  }

  scored.sort((a, b) => b.score - a.score)
  const matches = scored.filter((item) => item.score > 0).slice(0, 3)
  return matches.length ? matches : scored.slice(0, 2)
}

function buildDemoReply({ message, mode, assistantMode }) {
  const lower = message.toLowerCase()
  const students = getDemoStudents()
  const docs = getDemoDocuments()

  // Answer student directory questions directly from live local state
  if (lower.includes('how many student') || lower.includes('student count') || lower.includes('total student')) {
    const departments = [...new Set(students.map((s) => s.company?.name).filter(Boolean))]
    return {
      reply: `There are currently ${students.length} students in ScholarHub across ${departments.length} departments: ${departments.join(', ')}.`,
      sources: [],
    }
  }

  if (lower.includes('list student') || lower.includes('show student') || lower.includes('all student')) {
    const summary = students
      .slice(0, 10)
      .map((s, i) => `${i + 1}. ${s.name} — ${s.company?.name || 'General'} (${s.address?.city || 'Campus'})`)
      .join('\n')
    return {
      reply: `Here are the students currently in ScholarHub:\n${summary}`,
      sources: [],
    }
  }

  const hits = assistantMode === 'rag' ? searchDemoDocuments(message) : []
  const sources = hits.map((hit) => ({ name: hit.name, page: hit.page }))
  const contextSnippet = hits.map((hit) => `• "${hit.text.slice(0, 220)}${hit.text.length > 220 ? '…' : ''}"`).join('\n')

  if (mode === 'Exam Preparation') {
    const header = hits.length
      ? `Based on your uploaded notes (${hits.map((h) => h.name).join(', ')}):\n\n`
      : ''
    return {
      reply:
        `${header}16-Mark Structured Answer Outline — "${message}"\n\n` +
        `1. Introduction (2 marks)\nDefine the core concept clearly and state why it matters.\n\n` +
        `2. Core Principles / Architecture (6 marks)\n${contextSnippet || '• Break the topic into 3–4 key components.\n• Explain how each component interacts.'}\n\n` +
        `3. Diagram / Example (4 marks)\nInclude a neat labeled diagram and walk through one concrete real-world example.\n\n` +
        `4. Advantages, Limitations & Conclusion (4 marks)\nSummarize 2 strengths, 2 trade-offs, and a concise wrap-up sentence.`,
      sources,
    }
  }

  if (mode === 'Quiz Mode') {
    return {
      reply:
        `Practice MCQs — "${message}"\n\n` +
        `1. Which of the following best describes the primary goal of this topic?\n` +
        `   A) Memorizing isolated terms\n   B) Understanding core principles and applying them\n   C) Skipping foundational steps\n   D) Ignoring real-world constraints\n\n` +
        `2. When revising this concept for an exam, which approach is most effective?\n` +
        `   A) Reading once passively\n   B) Active recall + practice problems\n   C) Copying notes verbatim\n   D) Studying only the title\n\n` +
        `Answer Key: 1 → B, 2 → B` +
        (hits.length ? `\n\nGrounded excerpt:\n${contextSnippet}` : ''),
      sources,
    }
  }

  if (mode === 'Summarizer') {
    if (hits.length) {
      return {
        reply: `Key Summary from your uploaded documents:\n${contextSnippet}\n\nTakeaway: Focus on the main definitions, comparisons, and examples above for quick revision.`,
        sources,
      }
    }
    return {
      reply: `Quick Summary for "${message}":\n• Upload a .txt study note in the Documents tab to get grounded summaries directly from your file.\n• Break long chapters into: Definitions → Key Formula/Flow → Examples → Common Mistakes.`,
      sources: [],
    }
  }

  if (mode === 'Deep Learning') {
    return {
      reply:
        `Deep Dive — "${message}"\n\n` +
        (hits.length ? `From your notes:\n${contextSnippet}\n\n` : '') +
        `How to master this step by step:\n` +
        `1. Intuition: Explain the idea in one plain sentence as if teaching a friend.\n` +
        `2. Mechanics: Trace inputs, steps, and outputs.\n` +
        `3. Example: Apply it to a small, concrete case.\n` +
        `4. Self-check: Ask "what breaks if I remove one part?"`,
      sources,
    }
  }

  // Quick Answer (default)
  if (hits.length) {
    return {
      reply: `Here is what I found in your uploaded study materials (${docs.length} document${docs.length === 1 ? '' : 's'} connected):\n${contextSnippet}\n\nTip: Switch the mode dropdown to "Summarizer", "Exam Preparation", or "Quiz Mode" for structured study output.`,
      sources,
    }
  }

  return {
    reply:
      `ScholarHub AI (Demo Mode): I received "${message}".\n\n` +
      `• Try asking "How many students are there?" or "List students"\n` +
      `• Upload a .txt note in the Documents tab for real keyword-matched RAG answers\n` +
      `• Switch modes (Quick Answer, Deep Learning, Exam Preparation, Summarizer, Quiz Mode) to generate structured study help.\n\n` +
      `(Note: Connect your live backend API on port 8000 for full LLM & PDF/DOCX/PPTX parsing.)`,
    sources: [],
  }
}

export function demoChat({ message, conversation_id, mode, assistantMode }) {
  const convos = getDemoConversations()
  let convo = convos.find((item) => item.id === conversation_id)
  if (!convo) {
    const title = String(message || 'New conversation').trim().slice(0, 36) || 'New conversation'
    convo = createDemoConversation(title)
  }

  const { reply, sources } = buildDemoReply({ message, mode, assistantMode })
  const updatedMessages = [
    ...(convo.messages || []),
    { role: 'user', content: message },
    { role: 'assistant', content: reply, sources },
  ]
  const nextTitle =
    convo.title === 'New conversation'
      ? String(message || 'New conversation').trim().slice(0, 36)
      : convo.title

  const updatedConvo = { ...convo, title: nextTitle, messages: updatedMessages }
  const updatedAll = getDemoConversations().map((item) =>
    item.id === convo.id ? updatedConvo : item,
  )
  writeJson(DEMO_CONVOS_KEY, updatedAll)

  return {
    conversation_id: convo.id,
    reply,
    sources,
  }
}
