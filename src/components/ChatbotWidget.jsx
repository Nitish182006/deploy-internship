import { useEffect, useRef, useState } from 'react'
import {
  addDemoDocument,
  createDemoConversation,
  deleteDemoConversation,
  deleteDemoDocument,
  demoChat,
  getDemoConversations,
  getDemoDocuments,
  getDemoUser,
  isJsonResponse,
  renameDemoConversation,
} from '../utils/demoApi'

const API_URL = ''
const suggestedPrompts = [
  { icon: '◎', label: 'Explain a concept', prompt: 'Explain a difficult concept from my uploaded notes with a simple example.' },
  { icon: '▤', label: 'Summarize a PDF', prompt: 'Summarize the key ideas and important chapters from my uploaded PDF.' },
  { icon: 'A+', label: '16-mark answer', prompt: 'Prepare a well-structured university exam answer worth 16 marks.' },
  { icon: '?', label: 'Generate MCQs', prompt: 'Generate MCQs from my textbook and include an answer key.' },
]

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [assistantMode, setAssistantMode] = useState('rag')
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [documents, setDocuments] = useState([])
  const [conversations, setConversations] = useState([])
  const [conversationId, setConversationId] = useState('')
  const [mode, setMode] = useState('Quick Answer')
  const [tab, setTab] = useState('chat')
  const [uploading, setUploading] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi! Upload your study materials, then ask me anything about them.' },
  ])
  const messagesEndRef = useRef(null)

  async function api(path, options = {}, fallback) {
    let response
    try {
      response = await fetch(`${API_URL}${path}`, {
        credentials: 'include',
        ...options,
        headers: options.headers || {},
      })
    } catch {
      if (fallback) return fallback()
      throw new Error('Unable to reach the AI service.')
    }
    if (!isJsonResponse(response) || (response.status === 401 && getDemoUser())) {
      if (fallback) return fallback()
      throw new Error('AI backend is not connected.')
    }
    const data = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(data.detail || data.error || 'Request failed.')
    return data
  }

  async function loadWorkspace() {
    try {
      const [documentData, conversationData] = await Promise.all([
        api('/api/rag/documents', {}, () => ({ documents: getDemoDocuments() })),
        api('/api/rag/conversations', {}, () => ({ conversations: getDemoConversations() })),
      ])
      setDocuments(documentData.documents || [])
      setConversations(conversationData.conversations || [])
    } catch {
      // The assistant remains usable and reports API errors in chat.
    }
  }

  useEffect(() => {
    if (isOpen) loadWorkspace()
  }, [isOpen])

  useEffect(() => {
    function openAssistant(event) {
      setIsOpen(true)
      if (event.detail) setTab(event.detail)
    }
    window.addEventListener('scholarhub-open-assistant', openAssistant)
    return () => window.removeEventListener('scholarhub-open-assistant', openAssistant)
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isOpen])

  async function newConversation() {
    try {
      const data = await api('/api/rag/conversations', { method: 'POST' }, () => ({
        conversation: createDemoConversation(),
      }))
      setConversationId(data.conversation.id)
      setConversations((current) => [data.conversation, ...current])
      setMessages([{ role: 'assistant', content: 'New conversation started. What would you like to study?' }])
      setTab('chat')
    } catch (error) {
      setMessages((current) => [...current, { role: 'assistant', content: error.message }])
    }
  }

  async function openConversation(conversation) {
    setConversationId(conversation.id)
    setMessages(conversation.messages.length
      ? conversation.messages
      : [{ role: 'assistant', content: 'Continue your previous conversation.' }])
    setTab('chat')
  }

  async function renameConversation(conversation) {
    const title = window.prompt('Conversation name', conversation.title)
    if (!title?.trim()) return
    try {
      const data = await api(`/api/rag/conversations/${conversation.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      }, () => ({
        conversation: renameDemoConversation(conversation.id, title) || { ...conversation, title },
      }))
      setConversations((current) => current.map((item) => item.id === conversation.id ? data.conversation : item))
    } catch (error) {
      window.alert(error.message)
    }
  }

  async function deleteConversation(conversationIdToDelete) {
    if (!window.confirm('Delete this conversation?')) return
    await api(`/api/rag/conversations/${conversationIdToDelete}`, { method: 'DELETE' }, () => {
      deleteDemoConversation(conversationIdToDelete)
      return {}
    })
    setConversations((current) => current.filter((item) => item.id !== conversationIdToDelete))
    if (conversationIdToDelete === conversationId) {
      setConversationId('')
      setMessages([{ role: 'assistant', content: 'Conversation deleted. Start a new chat.' }])
    }
  }

  async function uploadFiles(event) {
    const files = Array.from(event.target.files || [])
    if (!files.length) return
    setUploading(true)
    for (const file of files) {
      const form = new FormData()
      form.append('file', file)
      try {
        const data = await api('/api/rag/documents', { method: 'POST', body: form }, async () => ({
          document: await addDemoDocument(file),
        }))
        setDocuments((current) => [...current, data.document])
      } catch (error) {
        setDocuments((current) => [...current, {
          id: `${file.name}-${Date.now()}`,
          name: file.name,
          status: 'failed',
          error: error.message,
        }])
      }
    }
    setUploading(false)
    event.target.value = ''
  }

  async function deleteDocument(documentId) {
    await api(`/api/rag/documents/${documentId}`, { method: 'DELETE' }, () => {
      deleteDemoDocument(documentId)
      return {}
    })
    setDocuments((current) => current.filter((item) => item.id !== documentId))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const message = input.trim()
    if (!message || isSending) return

    setMessages((current) => [...current, { role: 'user', content: message }])
    setInput('')
    setIsSending(true)
    try {
      const endpoint = assistantMode === 'ai' ? '/api/chat' : '/api/rag/chat'
      const data = await api(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, conversation_id: conversationId, mode }),
      }, () => demoChat({ message, conversation_id: conversationId, mode, assistantMode }))
      setConversationId(data.conversation_id)
      setMessages((current) => [...current, {
        role: 'assistant',
        content: data.reply,
        sources: data.sources,
      }])
      loadWorkspace()
    } catch (error) {
      setMessages((current) => [...current, { role: 'assistant', content: error.message }])
    } finally {
      setIsSending(false)
    }
  }

  function usePrompt(prompt) {
    setInput(prompt)
  }

  return (
    <div className="chatbot">
      {isOpen && (
        <section className="chatbot-panel chatbot-panel--rag" aria-label="ScholarHub RAG assistant">
          <header className="chatbot-header">
            <div className="chatbot-heading">
              <span className="chatbot-avatar chatbot-avatar--orb" aria-hidden="true"><span>✦</span></span>
              <div><h2>ScholarHub AI</h2><p><span className="chatbot-online-dot" /> Personal academic tutor</p></div>
            </div>
            <div className="chatbot-header-actions">
              <button type="button" onClick={newConversation} aria-label="Start new conversation" title="New conversation">＋</button>
              <button type="button" onClick={() => setIsOpen(false)} aria-label="Close assistant">×</button>
            </div>
          </header>

          <nav className="rag-tabs">
            <button type="button" className={tab === 'chat' ? 'active' : ''} onClick={() => setTab('chat')}>Chat</button>
            <button type="button" className={tab === 'documents' ? 'active' : ''} onClick={() => setTab('documents')}>Documents ({documents.length})</button>
            <button type="button" className={tab === 'history' ? 'active' : ''} onClick={() => setTab('history')}>History</button>
          </nav>

          {tab === 'chat' && (
            <>
              <div className="rag-controls">
                <select value={assistantMode} onChange={(event) => setAssistantMode(event.target.value)} aria-label="Assistant type">
                  <option value="ai">General AI</option>
                  <option value="rag">Document RAG</option>
                </select>
                <select value={mode} onChange={(event) => setMode(event.target.value)} aria-label="Study mode">
                  {['Quick Answer', 'Deep Learning', 'Exam Preparation', 'Summarizer', 'Quiz Mode'].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
                <button type="button" onClick={newConversation}>New chat</button>
              </div>
              <div className="chatbot-messages" aria-live="polite">
                {messages.length === 1 && (
                  <div className="rag-welcome">
                    <span className="rag-welcome-orb">✦</span>
                    <span className="rag-welcome-label">Your AI study companion</span>
                    <h3>What will we learn today?</h3>
                    <p>Ask about your notes, prepare for exams, or turn documents into focused practice.</p>
                    <div className="rag-prompt-grid">
                      {suggestedPrompts.map((item) => (
                        <button type="button" key={item.label} onClick={() => usePrompt(item.prompt)}>
                          <span>{item.icon}</span>
                          <strong>{item.label}</strong>
                          <small>{item.prompt}</small>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {messages.map((message, index) => (
                  <div key={`${message.role}-${index}`} className={`chatbot-message-row chatbot-message-row--${message.role}`}>
                    {message.role === 'assistant' && <span className="chatbot-message-avatar">S</span>}
                    <div className="chatbot-message">
                      {message.content}
                      {!!message.sources?.length && (
                        <div className="rag-sources">
                          Sources: {message.sources.map((source, sourceIndex) => (
                            <span key={`${source.name}-${source.page}-${sourceIndex}`}>
                              {source.name}{source.page ? ` (p. ${source.page})` : ''}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {isSending && <div className="chatbot-typing" aria-label="Assistant is typing"><span /><span /><span /></div>}
                <div ref={messagesEndRef} />
              </div>
              <form className="chatbot-form" onSubmit={handleSubmit}>
                <label className="rag-attachment" title="Upload study materials" aria-label="Upload study materials">
                  ＋
                  <input type="file" multiple accept=".pdf,.docx,.pptx,.txt" onChange={uploadFiles} disabled={uploading} />
                </label>
                <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about your uploaded materials..." aria-label="Chat message" disabled={isSending} />
                <button type="submit" disabled={isSending || !input.trim()} aria-label="Send message">↑</button>
              </form>
              <div className="rag-form-status">
                <span>{documents.length ? `${documents.length} document${documents.length === 1 ? '' : 's'} connected` : 'Upload documents for grounded answers'}</span>
                <span>AI may make mistakes. Verify important facts.</span>
              </div>
            </>
          )}

          {tab === 'documents' && (
            <div className="rag-workspace">
              <label className="rag-upload">
                <strong>{uploading ? 'Processing documents...' : 'Upload study materials'}</strong>
                <span>PDF, DOCX, PPTX, TXT • multiple files supported</span>
                <input type="file" multiple accept=".pdf,.docx,.pptx,.txt" onChange={uploadFiles} disabled={uploading} />
              </label>
              <div className="rag-document-list">
                {documents.map((document) => (
                  <div className="rag-document" key={document.id}>
                    <div><strong>{document.name}</strong><small>{document.status}{document.chunks ? ` • ${document.chunks} chunks` : ''}</small></div>
                    {document.status === 'ready'
                      ? <button type="button" onClick={() => deleteDocument(document.id)}>Delete</button>
                      : <span>{document.error || 'Processing'}</span>}
                  </div>
                ))}
                {!documents.length && <p>No documents uploaded yet.</p>}
              </div>
            </div>
          )}

          {tab === 'history' && (
            <div className="rag-workspace">
              <button type="button" className="rag-new-chat" onClick={newConversation}>+ New conversation</button>
              {conversations.map((conversation) => (
                <div className="rag-history-item" key={conversation.id}>
                  <button type="button" onClick={() => openConversation(conversation)}>{conversation.title}</button>
                  <span>
                    <button type="button" onClick={() => renameConversation(conversation)}>Rename</button>
                    <button type="button" onClick={() => deleteConversation(conversation.id)}>Delete</button>
                  </span>
                </div>
              ))}
              {!conversations.length && <p>No saved conversations.</p>}
            </div>
          )}
        </section>
      )}

      <button type="button" className="chatbot-launcher" onClick={() => setIsOpen((open) => !open)} aria-label={isOpen ? 'Close assistant' : 'Open RAG assistant'} aria-expanded={isOpen}>
        {isOpen ? '×' : 'AI'}
      </button>
    </div>
  )
}
