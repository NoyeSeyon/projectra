import React, { useEffect, useRef, useState } from 'react'
import { aiService } from '@/services/aiService'
import ReactMarkdown from 'react-markdown'
import { BotIcon, SendIcon, UserIcon, SparklesIcon, BookOpenIcon } from '@/components/icons/Icons'
import { useAuth } from '@/state/AuthContext'

interface Message {
  id: number
  type: 'user' | 'ai' | 'system'
  content: string
  timestamp: Date
  suggestions?: string[]
  resources?: any[]
  isError?: boolean
}

export default function AIChat({ 
  isVisible, 
  onClose, 
  onMinimize,
  isMinimized = false,
  context 
}: { 
  isVisible: boolean
  onClose: () => void
  onMinimize?: () => void
  isMinimized?: boolean
  context?: any 
}) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [onlineStatus, setOnlineStatus] = useState<'online' | 'typing' | 'thinking'>('online')
  const endRef = useRef<HTMLDivElement>(null)
  const { user } = useAuth()

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => { 
    endRef.current?.scrollIntoView({ behavior: 'smooth' }) 
  }, [messages])

  // Initialize welcome message
  useEffect(() => {
    if (isVisible && messages.length === 0) {
      const welcome: Message = {
        id: Date.now(),
        type: 'ai',
        content: `Hi${user ? ' ' + (user as any)?.firstName : ''}! 👋 I'm your ProJectra AI Assistant.

I can help you with:
• **Task Management** — break down complex work
• **Project Guidance** — best practices & timelines  
• **Skill Development** — learning resources
• **Tool Usage** — ProJectra tips & tricks

What can I help you with today?`,
        timestamp: new Date(),
        suggestions: [
          'How do I prioritize my tasks?',
          'Help me understand this project',
          'What skills should I develop?',
          'How to collaborate with other companies?'
        ]
      }
      setMessages([welcome])
      setSuggestions(welcome.suggestions || [])
    }
  }, [isVisible, user])

  const send = async (text?: string) => {
    const msg = (text ?? input).trim()
    if (!msg) return

    const userMsg: Message = {
      id: Date.now(),
      type: 'user',
      content: msg,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)
    setOnlineStatus('thinking')

    try {
      const resp = await aiService.getChatResponse({ message: msg, context })
      
      const aiMsg: Message = {
        id: Date.now() + 1,
        type: 'ai',
        content: resp.response,
        timestamp: new Date(),
        suggestions: resp.suggestions,
        resources: resp.resources
      }

      setMessages(prev => [...prev, aiMsg])
      setSuggestions(resp.suggestions || [])
      setOnlineStatus('online')
    } catch (e) {
      const errMsg: Message = {
        id: Date.now() + 1,
        type: 'ai',
        content: "I'm having trouble right now. Please try again shortly. 🔄",
        timestamp: new Date(),
        isError: true
      }
      setMessages(prev => [...prev, errMsg])
      setOnlineStatus('online')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
    if (e.key === 'Escape') {
      onClose()
    }
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    })
  }

  if (!isVisible) return null

  // Minimized state - show only header bar
  if (isMinimized) {
    return (
      <div className="fixed bottom-6 right-6 w-80 z-[9999] animate-in slide-in-from-bottom-2 duration-300">
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg shadow-lg border border-green-400 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                <BotIcon className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-sm">ProJectra AI</h3>
                <p className="text-green-100 text-xs">Online</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={onMinimize}
                className="text-white hover:bg-white/20 rounded p-1 transition-colors"
                title="Restore"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17L17 7M17 7H7m10 0v10" />
                </svg>
              </button>
              <button
                onClick={onClose}
                className="text-white hover:bg-white/20 rounded p-1 transition-colors"
                title="Close"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-lg shadow-2xl border border-gray-200 z-[9999] animate-in slide-in-from-bottom-4 duration-300 flex flex-col overflow-hidden">
      
      {/* WhatsApp-style Header */}
      <div className="bg-gradient-to-r from-green-500 to-green-600 px-4 py-3 flex items-center justify-between rounded-t-lg">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm">
            <BotIcon className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h3 className="text-white font-semibold">ProJectra AI Assistant</h3>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-200 rounded-full animate-pulse"></div>
              <p className="text-green-100 text-sm">
                {onlineStatus === 'thinking' ? 'Thinking...' : 
                 onlineStatus === 'typing' ? 'Typing...' : 'Online'}
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {onMinimize && (
            <button
              onClick={onMinimize}
              className="text-white hover:bg-white/20 rounded-full p-1.5 transition-colors"
              title="Minimize"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            </button>
          )}
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-full p-1.5 transition-colors"
            title="Close"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Messages Area with WhatsApp-like background */}
      <div 
        className="flex-1 overflow-y-auto p-4 space-y-3"
        style={{
          background: `linear-gradient(135deg, #e5ddd5 0%, #e5ddd5 100%), 
                       url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23f0f0f0' fill-opacity='0.4'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}
      >
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-3 shadow-sm ${
              message.type === 'user' 
                ? 'bg-gradient-to-r from-green-500 to-green-600 text-white rounded-br-sm' 
                : message.isError
                ? 'bg-red-100 text-red-800 border border-red-200 rounded-bl-sm'
                : 'bg-white text-gray-800 rounded-bl-sm'
            }`}>
              
              {/* Message Content */}
              <div className="mb-1">
                {message.type === 'ai' ? (
                  <ReactMarkdown className="prose prose-sm max-w-none text-gray-800">
                    {message.content}
                  </ReactMarkdown>
                ) : (
                  <p className="text-sm leading-relaxed">{message.content}</p>
                )}
              </div>

              {/* Timestamp */}
              <div className={`text-xs ${
                message.type === 'user' ? 'text-green-100' : 'text-gray-500'
              } mt-1 text-right`}>
                {formatTime(message.timestamp)}
                {message.type === 'user' && (
                  <span className="ml-1">
                    <svg className="w-3 h-3 inline" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </span>
                )}
              </div>

              {/* Resources */}
              {message.resources && message.resources.length > 0 && (
                <div className="mt-3 space-y-2">
                  <div className="flex items-center space-x-1 text-sm font-medium text-gray-700">
                    <BookOpenIcon className="w-4 h-4" />
                    <span>Helpful Resources:</span>
                  </div>
                  {message.resources.map((resource: any, index: number) => (
                    <div key={index} className="text-sm bg-blue-50 p-2 rounded border-l-2 border-blue-200">
                      <div className="font-medium text-blue-900">{resource.title}</div>
                      <div className="text-blue-700 text-xs mt-1">{resource.description}</div>
                      {resource.link && (
                        <a 
                          href={resource.link} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-blue-600 hover:text-blue-800 text-xs mt-1 inline-block"
                        >
                          Learn more →
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white rounded-2xl rounded-bl-sm p-3 shadow-sm max-w-[85%]">
              <div className="flex items-center space-x-2">
                <BotIcon className="w-4 h-4 text-gray-400" />
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Quick Suggestions */}
      {suggestions.length > 0 && (
        <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
          <div className="flex items-center space-x-1 text-xs font-medium text-gray-600 mb-2">
            <SparklesIcon className="w-3 h-3" />
            <span>Quick suggestions:</span>
          </div>
          <div className="flex flex-wrap gap-2 max-h-16 overflow-y-auto">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => send(suggestion)}
                className="text-xs bg-white border border-gray-200 rounded-full px-3 py-1 hover:bg-green-50 hover:border-green-200 hover:text-green-700 transition-all duration-200 whitespace-nowrap"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100 rounded-b-lg">
        <div className="flex items-end space-x-2">
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              className="w-full px-4 py-2 pr-12 bg-gray-50 border border-gray-200 rounded-full text-sm resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 max-h-20"
              rows={1}
              disabled={loading}
              style={{ minHeight: '40px' }}
            />
          </div>
          <button
            onClick={() => send()}
            disabled={!input.trim() || loading}
            className={`p-2 rounded-full transition-all duration-200 ${
              input.trim() && !loading
                ? 'bg-green-500 text-white hover:bg-green-600 transform hover:scale-105 shadow-lg' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            <SendIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  )
}
