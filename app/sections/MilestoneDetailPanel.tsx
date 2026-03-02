'use client'

import { useState } from 'react'
import { RiCheckLine, RiTimerLine, RiRobot2Line, RiLoader4Line } from 'react-icons/ri'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from '@/components/ui/sheet'
import { callAIAgent } from '@/lib/aiAgent'
import type { Milestone } from './MilestoneTracker'

interface Voter {
  name: string
  address: string
  status: 'voted' | 'pending'
  timestamp: string | null
}

const voterData: Record<number, Voter[]> = {
  1: [
    { name: 'Dr. Sarah Chen', address: 'ALGO...A3F2', status: 'voted', timestamp: '2025-12-14 09:23' },
    { name: 'Prof. James Liu', address: 'ALGO...B7D1', status: 'voted', timestamp: '2025-12-14 14:51' },
    { name: 'Ms. Priya Patel', address: 'ALGO...C9E4', status: 'voted', timestamp: '2025-12-15 08:12' },
  ],
  2: [
    { name: 'Dr. Sarah Chen', address: 'ALGO...A3F2', status: 'voted', timestamp: '2025-12-20 10:05' },
    { name: 'Prof. James Liu', address: 'ALGO...B7D1', status: 'voted', timestamp: '2025-12-20 16:33' },
    { name: 'Ms. Priya Patel', address: 'ALGO...C9E4', status: 'pending', timestamp: null },
  ],
  3: [
    { name: 'Dr. Sarah Chen', address: 'ALGO...A3F2', status: 'pending', timestamp: null },
    { name: 'Prof. James Liu', address: 'ALGO...B7D1', status: 'pending', timestamp: null },
    { name: 'Ms. Priya Patel', address: 'ALGO...C9E4', status: 'pending', timestamp: null },
  ],
}

const VOTING_ANALYST_ID = '69a537e5fe21f211258d3fa2'

interface VoteAnalysis {
  voting_summary: string
  pattern_analysis: string
  pending_actions: string
  transparency_narrative: string
}

interface MilestoneDetailPanelProps {
  milestone: Milestone | null
  open: boolean
  onClose: () => void
  onSetActiveAgent: (id: string | null) => void
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-xs mt-2 mb-0.5">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-sm mt-2 mb-0.5">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-sm mt-2 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-3 list-disc text-xs">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-3 list-decimal text-xs">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-0.5" />
        return <p key={i} className="text-xs">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

export default function MilestoneDetailPanel({ milestone, open, onClose, onSetActiveAgent }: MilestoneDetailPanelProps) {
  const [analysis, setAnalysis] = useState<VoteAnalysis | null>(null)
  const [analysisLoading, setAnalysisLoading] = useState(false)
  const [analysisError, setAnalysisError] = useState<string | null>(null)

  const voters = milestone ? (voterData[milestone.id] ?? voterData[3] ?? []) : []

  const handleExplainVotes = async () => {
    if (!milestone) return
    setAnalysisLoading(true)
    setAnalysisError(null)
    setAnalysis(null)
    onSetActiveAgent(VOTING_ANALYST_ID)

    const message = `Analyze votes for milestone "${milestone.name}" (ID: ${milestone.id}). Amount: ${milestone.amount} ALGO. Status: ${milestone.status}. Votes: ${milestone.votesFor}/${milestone.votesTotal}. Voters: ${voters.map(v => `${v.name} (${v.status})`).join(', ')}.`

    try {
      const result = await callAIAgent(message, VOTING_ANALYST_ID)
      if (result.success && result.response?.status === 'success') {
        const data = result.response.result
        setAnalysis({
          voting_summary: data?.voting_summary ?? '',
          pattern_analysis: data?.pattern_analysis ?? '',
          pending_actions: data?.pending_actions ?? '',
          transparency_narrative: data?.transparency_narrative ?? '',
        })
      } else {
        setAnalysisError(result.error ?? result.response?.message ?? 'Analysis failed')
      }
    } catch {
      setAnalysisError('Network error while analyzing votes')
    } finally {
      setAnalysisLoading(false)
      onSetActiveAgent(null)
    }
  }

  return (
    <Sheet open={open} onOpenChange={(v) => { if (!v) onClose() }}>
      <SheetContent side="right" className="w-full sm:max-w-md p-0">
        <SheetHeader className="p-4 pb-2">
          <SheetTitle className="text-sm font-semibold">{milestone?.name ?? 'Milestone'}</SheetTitle>
          <SheetDescription className="text-xs flex items-center gap-2">
            <span className="font-mono">{milestone?.amount?.toLocaleString() ?? 0} ALGO</span>
            {milestone && (
              milestone.status === 'approved'
                ? <Badge className="bg-green-100 text-green-700 hover:bg-green-100 text-xs px-1.5 py-0">Approved</Badge>
                : milestone.status === 'voting'
                ? <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 text-xs px-1.5 py-0">Voting</Badge>
                : <Badge className="bg-gray-100 text-gray-500 hover:bg-gray-100 text-xs px-1.5 py-0">Pending</Badge>
            )}
          </SheetDescription>
        </SheetHeader>
        <Separator />
        <ScrollArea className="h-[calc(100vh-80px)]">
          <div className="p-4 space-y-4">
            <div>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Voter Panel</h3>
              <div className="space-y-2">
                {voters.map((voter, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-secondary/50 rounded border border-border">
                    <div className="flex items-center gap-2">
                      {voter.status === 'voted' ? (
                        <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
                          <RiCheckLine className="w-3 h-3 text-green-600" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center">
                          <RiTimerLine className="w-3 h-3 text-amber-600" />
                        </div>
                      )}
                      <div>
                        <p className="text-xs font-medium">{voter.name}</p>
                        <p className="text-xs text-muted-foreground font-mono">{voter.address}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      {voter.timestamp ? (
                        <p className="text-xs text-muted-foreground">{voter.timestamp}</p>
                      ) : (
                        <p className="text-xs text-amber-600">Pending</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Button size="sm" className="w-full h-7 text-xs gap-1.5" onClick={handleExplainVotes} disabled={analysisLoading}>
              {analysisLoading ? (
                <><RiLoader4Line className="w-3.5 h-3.5 animate-spin" /> Analyzing...</>
              ) : (
                <><RiRobot2Line className="w-3.5 h-3.5" /> Explain Votes</>
              )}
            </Button>

            {analysisError && (
              <div className="p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">{analysisError}</div>
            )}

            {analysis && (
              <Card className="border border-border shadow-none">
                <CardContent className="p-3 space-y-3">
                  <div className="flex items-center gap-1.5 mb-1">
                    <RiRobot2Line className="w-3.5 h-3.5 text-primary" />
                    <span className="text-xs font-semibold text-primary">Voting Analysis</span>
                  </div>
                  {analysis.voting_summary && (
                    <div>
                      <p className="text-xs font-semibold mb-0.5">Summary</p>
                      {renderMarkdown(analysis.voting_summary)}
                    </div>
                  )}
                  {analysis.pattern_analysis && (
                    <div>
                      <Separator className="my-1" />
                      <p className="text-xs font-semibold mb-0.5">Pattern Analysis</p>
                      {renderMarkdown(analysis.pattern_analysis)}
                    </div>
                  )}
                  {analysis.pending_actions && (
                    <div>
                      <Separator className="my-1" />
                      <p className="text-xs font-semibold mb-0.5">Pending Actions</p>
                      {renderMarkdown(analysis.pending_actions)}
                    </div>
                  )}
                  {analysis.transparency_narrative && (
                    <div>
                      <Separator className="my-1" />
                      <p className="text-xs font-semibold mb-0.5">Transparency</p>
                      {renderMarkdown(analysis.transparency_narrative)}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
