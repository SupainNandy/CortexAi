import React, { useState, useRef, useEffect } from 'react'
import { signInWithPopup, signOut } from 'firebase/auth'
import { useDispatch, useSelector } from 'react-redux'
import { auth, googleProvider } from '../../utils/firebase'
import api from '../../utils/axios'
import { API_ENDPOINTS } from '../config/apiEndpoints'
import { setUserdata } from '../redux/user.slice'
import {
  fetchConversations,
  createConversation,
  fetchMessages,
  sendAgentMessage,
  deleteConversation,
  setActiveConversationId,
  resetConversations,
} from '../redux/conversation.slice'
import MessageContent from '../components/MessageContent'

const AGENT_OPTIONS = [
  { id: 'auto', label: 'Auto', model: 'Router: openai/gpt-oss-120b' },
  { id: 'chat', label: 'Chat', model: 'Groq · openai/gpt-oss-120b' },
  { id: 'coding', label: 'Coding', model: 'Gemini · gemini-4-hydrogen' },
  { id: 'pdf', label: 'PDF', model: 'Groq · openai/gpt-oss-120b' },
  { id: 'ppt', label: 'PPT', model: 'Groq · openai/gpt-oss-120b' },
  { id: 'search', label: 'Search', model: 'Tavily + openai/gpt-oss-120b' },
  { id: 'image', label: 'Image', model: 'Pollinations.ai · Flux (Free)' },
]

const STARTER_PROMPTS = [
  'Explain how LangGraph routing works',
  'Help me debug a React component',
  'Summarize my project architecture',
  'Draft a quick team update',
]

const Home = () => {
  const userData = useSelector((state) => state.user.userData)
  const {
    conversations,
    activeConversationId,
    messages,
    loadingConversations,
    loadingMessages,
    sending,
    error: convError,
  } = useSelector((state) => state.conversation)

  const dispatch = useDispatch()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dark, setDark] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [input, setInput] = useState('')
  const [selectedAgent, setSelectedAgent] = useState('auto')
  const [attachedFile, setAttachedFile] = useState(null)
  const [copiedId, setCopiedId] = useState(null)

  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const fileInputRef = useRef(null)

  const activeConversation =
    conversations.find((c) => c._id === activeConversationId) || null

  // Fetch conversations via Redux when user logs in
  useEffect(() => {
    if (!userData) return
    dispatch(fetchConversations())
  }, [userData, dispatch])

  // Fetch messages via Redux when activeConversationId changes
  useEffect(() => {
    if (!userData || !activeConversationId) return
    dispatch(fetchMessages(activeConversationId))
  }, [activeConversationId, userData, dispatch])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, sending])

  const handleGoogleLogin = async () => {
    setLoading(true)
    setError('')
    try {
      const result = await signInWithPopup(auth, googleProvider)
      const token = await result.user.getIdToken()
      const { data } = await api.post(API_ENDPOINTS.AUTH.LOGIN, { token })
      dispatch(setUserdata(data))
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Google sign-in failed')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await signOut(auth)
    dispatch(setUserdata(null))
    dispatch(resetConversations())
  }

  const handleNewChat = async () => {
    await dispatch(createConversation())
    setInput('')
    inputRef.current?.focus()
  }

  const handleSelectConversation = (id) => {
    if (id === activeConversationId) return
    dispatch(setActiveConversationId(id))
  }

  const handleDeleteConversation = (e, id) => {
    e.stopPropagation()
    dispatch(deleteConversation(id))
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setAttachedFile({
        name: file.name,
        content: typeof reader.result === 'string' ? reader.result : '',
      })
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const handleCopyMessage = (id, text) => {
    navigator.clipboard?.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 1500)
  }

  const handleSendMessage = async (promptText) => {
    const rawText = (promptText ?? input).trim()
    if ((!rawText && !attachedFile) || sending) return
    const text = attachedFile
      ? `${rawText || 'Analyze this file:'}\n\n[Attached File: ${attachedFile.name}]\n${attachedFile.content.slice(0, 12000)}`
      : rawText
    setInput('')
    setAttachedFile(null)
    dispatch(
      sendAgentMessage({
        prompt: text,
        conversationId: activeConversationId,
        agent: selectedAgent,
      })
    )
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  // Login screen when not signed in
  if (!userData) {
    return (
      <div
        className={`min-h-screen w-full flex flex-col transition-colors duration-200 ${
          dark ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-900'
        }`}
      >
        <header
          className={`flex w-full items-center justify-between border-b px-6 py-4 sm:px-10 ${
            dark ? 'border-neutral-900' : 'border-neutral-200'
          }`}
        >
          <span className="text-lg font-semibold tracking-tight">CortexAi</span>
          <button
            onClick={() => setDark((prev) => !prev)}
            aria-label="Toggle theme"
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              dark
                ? 'border-neutral-800 bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
                : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            {dark ? 'Light' : 'Dark'}
          </button>
        </header>

        <main className="flex flex-1 items-center justify-center px-4">
          <div className="w-full max-w-sm space-y-6 text-center">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Sign in to CortexAi</h1>
              <p className={`mt-1.5 text-sm ${dark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                Use your Google account to continue
              </p>
            </div>

            {error && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-500">
                {error}
              </div>
            )}

            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className={`flex w-full items-center justify-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer ${
                dark
                  ? 'border-neutral-800 bg-white text-neutral-900 hover:bg-neutral-200'
                  : 'border-neutral-200 bg-white text-neutral-900 shadow-sm hover:bg-neutral-100'
              }`}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              {loading ? 'Signing in...' : 'Continue with Google'}
            </button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div
      className={`h-screen w-full flex overflow-hidden transition-colors duration-200 ${
        dark ? 'bg-neutral-950 text-neutral-100' : 'bg-white text-neutral-900'
      }`}
    >
      {/* Left Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-72' : 'w-0'
        } shrink-0 flex flex-col overflow-hidden border-r transition-all duration-200 ${
          dark ? 'border-neutral-800 bg-neutral-900/70' : 'border-neutral-200 bg-neutral-50'
        }`}
      >
        <div className="flex flex-col h-full w-72">
          {/* Brand + New Chat */}
          <div className="p-3 space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-base font-semibold tracking-tight">CortexAi</span>
              <button
                onClick={() => setSidebarOpen(false)}
                title="Close sidebar"
                className={`rounded-lg p-1.5 text-xs transition cursor-pointer ${
                  dark ? 'text-neutral-400 hover:bg-neutral-800 hover:text-white' : 'text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900'
                }`}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7M18 19l-7-7 7-7" />
                </svg>
              </button>
            </div>

            <button
              onClick={handleNewChat}
              className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition cursor-pointer ${
                dark
                  ? 'border-neutral-700 bg-neutral-800/80 text-white hover:bg-neutral-700'
                  : 'border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100 shadow-xs'
              }`}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              New Chat
            </button>
          </div>

          {/* Recent Conversations */}
          <div className="flex-1 overflow-y-auto px-3 py-2">
            <p
              className={`px-2 mb-1.5 text-[11px] font-semibold uppercase tracking-wider ${
                dark ? 'text-neutral-500' : 'text-neutral-400'
              }`}
            >
              Recent
            </p>
            <div className="space-y-0.5">
              {loadingConversations ? (
                <p className={`px-2 py-1 text-xs ${dark ? 'text-neutral-500' : 'text-neutral-400'}`}>
                  Loading...
                </p>
              ) : conversations.length === 0 ? (
                <p className={`px-2 py-1 text-xs ${dark ? 'text-neutral-500' : 'text-neutral-400'}`}>
                  No conversation
                </p>
              ) : (
                conversations.map((conv) => (
                  <div
                    key={conv._id}
                    onClick={() => handleSelectConversation(conv._id)}
                    className={`group flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm cursor-pointer transition ${
                      activeConversationId === conv._id
                        ? dark
                          ? 'bg-neutral-800 text-white font-medium'
                          : 'bg-neutral-200/80 text-neutral-900 font-medium'
                        : dark
                          ? 'text-neutral-300 hover:bg-neutral-800/50'
                          : 'text-neutral-700 hover:bg-neutral-200/50'
                    }`}
                  >
                    <span className="truncate">{conv.title || 'New Chat'}</span>
                    <button
                      onClick={(e) => handleDeleteConversation(e, conv._id)}
                      title="Delete conversation"
                      className={`shrink-0 rounded p-1 transition cursor-pointer ${
                        dark
                          ? 'text-neutral-500 hover:bg-neutral-700 hover:text-red-400'
                          : 'text-neutral-400 hover:bg-neutral-300 hover:text-red-500'
                      }`}
                    >
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* User Profile Footer */}
          <div
            className={`border-t p-3 flex items-center justify-between gap-2 ${
              dark ? 'border-neutral-800' : 'border-neutral-200'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {userData.avatar || userData.avtar || userData.photoURL || auth.currentUser?.photoURL ? (
                <img
                  src={
                    userData.avatar ||
                    userData.avtar ||
                    userData.photoURL ||
                    auth.currentUser?.photoURL
                  }
                  alt={userData.name || 'User'}
                  referrerPolicy="no-referrer"
                  className="h-8 w-8 rounded-full object-cover shrink-0"
                />
              ) : (
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                    dark ? 'bg-neutral-800 text-white' : 'bg-neutral-200 text-neutral-800'
                  }`}
                >
                  {(userData.name || userData.email || 'U')[0].toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium leading-tight">{userData.name || 'User'}</p>
                <p className={`truncate text-[11px] ${dark ? 'text-neutral-500' : 'text-neutral-400'}`}>
                  {userData.email}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              title="Sign out"
              className={`shrink-0 rounded-lg border px-2 py-1 text-xs transition cursor-pointer ${
                dark
                  ? 'border-neutral-800 text-neutral-400 hover:bg-neutral-800 hover:text-white'
                  : 'border-neutral-200 text-neutral-600 hover:bg-neutral-200 hover:text-neutral-900'
              }`}
            >
              Out
            </button>
          </div>
        </div>
      </aside>

      {/* Right Side: Chat Area */}
      <main className="flex-1 flex flex-col min-w-0 h-full">
        {/* Chat Header */}
        <header
          className={`flex items-center justify-between border-b px-4 py-3 ${
            dark ? 'border-neutral-800/80' : 'border-neutral-200'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                title="Open sidebar"
                className={`rounded-lg p-1.5 transition cursor-pointer ${
                  dark ? 'text-neutral-400 hover:bg-neutral-800 hover:text-white' : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900'
                }`}
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {activeConversation ? activeConversation.title || 'New Chat' : 'New Chat'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setDark((prev) => !prev)}
            aria-label="Toggle theme"
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              dark
                ? 'border-neutral-800 bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
                : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            {dark ? 'Light' : 'Dark'}
          </button>
        </header>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
          <div className="mx-auto max-w-5xl space-y-5">
            {convError && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-400">
                {convError}
              </div>
            )}

            {loadingMessages ? (
              <p className={`py-10 text-center text-sm ${dark ? 'text-neutral-500' : 'text-neutral-400'}`}>
                Loading conversation history...
              </p>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight">How can I help you today?</h2>
                  <p className={`mt-1.5 text-sm ${dark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                    Start a conversation with CortexAi
                  </p>
                </div>

                <div className="grid w-full max-w-xl grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => handleSendMessage(prompt)}
                      className={`rounded-xl border px-4 py-3 text-left text-sm transition cursor-pointer ${
                        dark
                          ? 'border-neutral-800 bg-neutral-900/60 text-neutral-300 hover:border-neutral-700 hover:bg-neutral-800/80'
                          : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-300 hover:bg-neutral-100'
                      }`}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg._id}
                  className={`group flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed whitespace-pre-wrap transition-all duration-300 ${
                      msg.role === 'user'
                        ? dark
                          ? 'bg-neutral-800 text-white'
                          : 'bg-neutral-900 text-white'
                        : dark
                          ? 'bg-neutral-900 border border-neutral-800 text-neutral-200'
                          : 'bg-neutral-100 text-neutral-900'
                    }`}
                  >
                    {msg.role === 'assistant' && (msg.agent || msg.model) && (
                      <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium">
                        {msg.agent && (
                          <span
                            className={`rounded-full px-2 py-0.5 capitalize ${
                              dark
                                ? 'bg-neutral-800 text-neutral-200'
                                : 'bg-neutral-200 text-neutral-800'
                            }`}
                          >
                            {msg.agent}
                          </span>
                        )}
                        {msg.model && (
                          <span className={dark ? 'text-neutral-400' : 'text-neutral-500'}>
                            {msg.model}
                          </span>
                        )}
                      </div>
                    )}
                    {msg.role === 'assistant' ? (
                      <MessageContent content={msg.content} dark={dark} />
                    ) : (
                      msg.content
                    )}
                  </div>
                  <div
                    className={`mt-1 flex items-center gap-1 px-1 transition-opacity duration-150 ${
                      msg.role === 'user'
                        ? 'opacity-0 group-hover:opacity-100'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleCopyMessage(msg._id, msg.content)}
                      title={copiedId === msg._id ? 'Copied' : 'Copy'}
                      className={`inline-flex items-center gap-1 rounded-md p-1.5 transition cursor-pointer ${
                        copiedId === msg._id
                          ? 'text-emerald-400'
                          : dark
                            ? 'text-neutral-500 hover:bg-neutral-800 hover:text-neutral-200'
                            : 'text-neutral-400 hover:bg-neutral-200 hover:text-neutral-700'
                      }`}
                    >
                      {copiedId === msg._id ? (
                        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              ))
            )}

            {sending && (
              <div className="flex justify-start">
                {selectedAgent === 'image' ? (
                  <div
                    className={`w-full max-w-sm rounded-2xl border p-4 space-y-3 ${
                      dark
                        ? 'border-neutral-800 bg-neutral-900'
                        : 'border-neutral-200 bg-neutral-100'
                    }`}
                  >
                    <div
                      className={`h-56 w-full rounded-xl animate-pulse ${
                        dark
                          ? 'bg-gradient-to-br from-neutral-800 via-neutral-700/60 to-neutral-800'
                          : 'bg-gradient-to-br from-neutral-200 via-neutral-300/70 to-neutral-200'
                      }`}
                    />
                    <div className={`flex items-center gap-2 text-xs font-medium ${dark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                      <span className="h-2 w-2 rounded-full bg-sky-500 animate-ping" />
                      Generating image...
                    </div>
                  </div>
                ) : (
                  <div
                    className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm ${
                      dark
                        ? 'border-neutral-800 bg-neutral-900 text-neutral-300'
                        : 'border-neutral-200 bg-neutral-100 text-neutral-600'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-sky-400 animate-bounce [animation-delay:-0.3s]" />
                      <span className="h-2 w-2 rounded-full bg-sky-400 animate-bounce [animation-delay:-0.15s]" />
                      <span className="h-2 w-2 rounded-full bg-sky-400 animate-bounce" />
                    </div>
                    <span className="text-xs font-medium tracking-wide">
                      Generating response...
                    </span>
                  </div>
                )}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Chat Input Bar */}
        <div className="px-4 pb-5 pt-2 sm:px-6">
          <div
            className={`mx-auto max-w-5xl rounded-2xl border px-4 py-3 transition ${
              dark
                ? 'border-neutral-800 bg-neutral-900 focus-within:border-neutral-700'
                : 'border-neutral-300 bg-white focus-within:border-neutral-400 shadow-xs'
            }`}
          >
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
              {AGENT_OPTIONS.map((option) => {
                const isActive = selectedAgent === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSelectedAgent(option.id)}
                    title={`Model: ${option.model}`}
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition cursor-pointer ${
                      isActive
                        ? dark
                          ? 'border-white bg-white text-neutral-900'
                          : 'border-neutral-900 bg-neutral-900 text-white'
                        : dark
                          ? 'border-neutral-700 bg-neutral-800/70 text-neutral-300 hover:bg-neutral-700 hover:text-white'
                          : 'border-neutral-200 bg-neutral-100 text-neutral-600 hover:bg-neutral-200 hover:text-neutral-900'
                    }`}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
            {attachedFile && (
              <div className="mb-2 flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs ${
                    dark
                      ? 'border-neutral-700 bg-neutral-800 text-neutral-200'
                      : 'border-neutral-300 bg-neutral-100 text-neutral-800'
                  }`}
                >
                  <span className="max-w-[200px] truncate">{attachedFile.name}</span>
                  <button
                    type="button"
                    onClick={() => setAttachedFile(null)}
                    className="text-neutral-400 hover:text-red-400 cursor-pointer"
                    title="Remove file"
                  >
                    ×
                  </button>
                </span>
              </div>
            )}
            <div className="flex items-end gap-2">
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Upload file"
                className={`shrink-0 rounded-xl p-2 transition cursor-pointer ${
                  dark
                    ? 'text-neutral-400 hover:bg-neutral-800 hover:text-white'
                    : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900'
                }`}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
              </button>
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  selectedAgent === 'auto'
                    ? 'Message CortexAi...'
                    : `Message ${AGENT_OPTIONS.find((a) => a.id === selectedAgent)?.label} agent...`
                }
                className="flex-1 resize-none bg-transparent py-1.5 text-sm outline-none max-h-36 placeholder:text-neutral-500"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={(!input.trim() && !attachedFile) || sending}
                title="Send message"
                className={`shrink-0 rounded-xl p-2 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                  dark
                    ? 'bg-white text-neutral-900 hover:bg-neutral-200'
                    : 'bg-neutral-900 text-white hover:bg-neutral-700'
                }`}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
          <p className={`mt-2 text-center text-[11px] ${dark ? 'text-neutral-600' : 'text-neutral-400'}`}>
            Press Enter to send, Shift + Enter for new line
          </p>
        </div>
      </main>
    </div>
  )
}

export default Home
