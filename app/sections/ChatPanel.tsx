'use client'

import { useState, useRef, useEffect } from 'react'
import { RiMessage2Line, RiCloseLine, RiSendPlaneLine, RiRobot2Line, RiUser3Line, RiLoader4Line } from 'react-icons/ri'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { callAIAgent } from '@/lib/aiAgent'

const GRANT_INSIGHTS_ID = '69a537e560efc11acdbd7d6b'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  summary?: string
  details?: string
  recommendations?: string
}

interface ChatPanelProps {
  onSetActiveAgent: (id: string | null) => void
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-xs mt-1.5 mb-0.5">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-xs mt-1.5 mb-0.5">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-sm mt-2 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-3 list-disc text-xs">{formatInlineChat(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-3 list-decimal text-xs">{formatInlineChat(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-0.5" />
        return <p key={i} className="text-xs">{formatInlineChat(line)}</p>
      })}
    </div>
  )
}

function formatInlineChat(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

export default function ChatPanel({ onSetActiveAgent }: ChatPanelProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = async () => {
    const trimmed = input.trim()
    if (!trimmed || loading) return

    const userMsg: ChatMessage = { role: 'user', content: trimmed }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)
    onSetActiveAgent(GRANT_INSIGHTS_ID)

    const contextMessage = `Grant Context:
- Total Funds: 50,000 ALGO
- Released: 20,000 ALGO (40%)
- Remaining: 30,000 ALGO (60%)
- Milestones: 5 total, 1 approved (released), 1 in voting (2/3 votes), 3 pending
- Current Stage: Milestone 2 - Core Smart Contract Development (Voting)

User Question: ${trimmed}`

    try {
      const result = await callAIAgent(contextMessage, GRANT_INSIGHTS_ID)
      if (result.success && result.response?.status === 'success') {
        const data = result.response.result
        const assistantMsg: ChatMessage = {
          role: 'assistant',
          content: data?.summary ?? data?.details ?? 'Response received.',
          summary: data?.summary ?? '',
          details: data?.details ?? '',
          recommendations: data?.recommendations ?? '',
        }
        setMessages(prev => [...prev, assistantMsg])
      } else {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: result.error ?? result.response?.message ?? 'Unable to get a response.',
        }])
      }
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Network error. Please try again.',
      }])
    } finally {
      setLoading(false)
      onSetActiveAgent(null)
    }
  }

  return (
    <>
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed z-50 w-11 h-11 rounded-full shadow-lg"
          style={{ bottom: '80px', right: '20px' }}
        >
          <RiMessage2Line className="w-5 h-5" />
        </Button>
      )}

      {isOpen && (
        <Card
          className="fixed z-50 border border-border shadow-lg flex flex-col"
          style={{ bottom: '80px', right: '20px', width: '380px', height: '500px' }}
        >
          <div className="flex items-center justify-between p-3 border-b border-border bg-card">
            <div className="flex items-center gap-2">
              <RiRobot2Line className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold">Grant Assistant</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-1 rounded hover:bg-secondary transition-colors">
              <RiCloseLine className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>

          <ScrollArea className="flex-1 p-3">
            <div ref={scrollRef} className="space-y-3">
              {messages.length === 0 && (
                <div className="text-center py-8">
                  <RiRobot2Line className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">Ask about your grant, milestones, or funding status.</p>
                </div>
              )}
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.role === 'assistant' && (
                    <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                      <RiRobot2Line className="w-3 h-3 text-primary-foreground" />
                    </div>
                  )}
                  <div className={`max-w-[85%] rounded p-2 ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}>
                    {msg.role === 'assistant' && msg.summary ? (
                      <div className="space-y-2">
                        {msg.summary && (
                          <div>
                            <p className="text-xs font-semibold mb-0.5">Summary</p>
                            {renderMarkdown(msg.summary)}
                          </div>
                        )}
                        {msg.details && (
                          <div>
                            <p className="text-xs font-semibold mb-0.5">Details</p>
                            {renderMarkdown(msg.details)}
                          </div>
                        )}
                        {msg.recommendations && (
                          <div>
                            <p className="text-xs font-semibold mb-0.5">Recommendations</p>
                            {renderMarkdown(msg.recommendations)}
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs">{msg.content}</p>
                    )}
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-5 h-5 rounded-full bg-secondary flex items-center justify-center flex-shrink-0 mt-0.5">
                      <RiUser3Line className="w-3 h-3 text-foreground" />
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="flex gap-2 items-center">
                  <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                    <RiRobot2Line className="w-3 h-3 text-primary-foreground" />
                  </div>
                  <div className="bg-secondary rounded p-2 flex items-center gap-1">
                    <RiLoader4Line className="w-3 h-3 animate-spin text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Analyzing...</span>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="p-3 border-t border-border">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSend() }}
                placeholder="Ask about your grant..."
                className="flex-1 px-2 py-1.5 text-xs bg-secondary border border-border rounded focus:outline-none focus:ring-1 focus:ring-ring"
                disabled={loading}
              />
              <Button size="sm" className="h-7 w-7 p-0" onClick={handleSend} disabled={loading || !input.trim()}>
                <RiSendPlaneLine className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </Card>
      )}
    </>
  )
}
