'use client'

import React, { useState } from 'react'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { RiRobot2Line } from 'react-icons/ri'

import Header from './sections/Header'
import OverviewCards from './sections/OverviewCards'
import MilestoneTracker from './sections/MilestoneTracker'
import type { Milestone } from './sections/MilestoneTracker'
import MilestoneDetailPanel from './sections/MilestoneDetailPanel'
import VisualProgress from './sections/VisualProgress'
import TransactionHistory from './sections/TransactionHistory'
import ChatPanel from './sections/ChatPanel'

const GRANT_INSIGHTS_ID = '69a537e560efc11acdbd7d6b'
const VOTING_ANALYST_ID = '69a537e5fe21f211258d3fa2'

const initialMilestones: Milestone[] = [
  { id: 1, name: 'Project Setup & Architecture', amount: 10000, votesFor: 3, votesTotal: 3, status: 'approved', released: true, releaseDate: '2025-12-15' },
  { id: 2, name: 'Core Smart Contract Development', amount: 15000, votesFor: 2, votesTotal: 3, status: 'voting', released: false, releaseDate: null },
  { id: 3, name: 'Frontend Integration & Testing', amount: 12000, votesFor: 0, votesTotal: 3, status: 'pending', released: false, releaseDate: null },
  { id: 4, name: 'Security Audit & Deployment', amount: 8000, votesFor: 0, votesTotal: 3, status: 'pending', released: false, releaseDate: null },
  { id: 5, name: 'Documentation & Handover', amount: 5000, votesFor: 0, votesTotal: 3, status: 'pending', released: false, releaseDate: null },
]

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [useSample, setUseSample] = useState(true)
  const [milestones, setMilestones] = useState<Milestone[]>(initialMilestones)
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const handleSelectMilestone = (m: Milestone) => {
    setSelectedMilestone(m)
    setDetailOpen(true)
  }

  const handleReleaseFunds = (id: number) => {
    setMilestones(prev => prev.map(m => m.id === id ? { ...m, released: true, releaseDate: '2025-12-22' } : m))
  }

  const handleCloseDetail = () => {
    setDetailOpen(false)
    setSelectedMilestone(null)
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground">
        <Header />

        <main className="max-w-7xl mx-auto px-4 pt-14 pb-24">
          {/* Top bar: Sample toggle */}
          <div className="flex items-center justify-between py-3">
            <h1 className="text-base font-semibold">Sponsor Dashboard</h1>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Sample Data</span>
              <Switch checked={useSample} onCheckedChange={setUseSample} />
            </div>
          </div>

          <div className="space-y-3">
            <OverviewCards useSample={useSample} />
            <MilestoneTracker
              milestones={milestones}
              useSample={useSample}
              onSelectMilestone={handleSelectMilestone}
              onReleaseFunds={handleReleaseFunds}
            />
            <VisualProgress useSample={useSample} />
            <TransactionHistory useSample={useSample} />

            {/* Agent Status */}
            <div className="border border-border rounded bg-card p-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">AI Agents</p>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex items-center gap-2 p-2 rounded bg-secondary/50 border border-border flex-1">
                  <RiRobot2Line className="w-4 h-4 text-primary" />
                  <div className="flex-1">
                    <p className="text-xs font-medium">Grant Insights Agent</p>
                    <p className="text-xs text-muted-foreground">Answers grant questions via chat</p>
                  </div>
                  <Badge variant="outline" className="text-xs px-1.5 py-0">
                    {activeAgentId === GRANT_INSIGHTS_ID ? (
                      <span className="text-green-600 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />Active</span>
                    ) : (
                      <span className="text-muted-foreground">Idle</span>
                    )}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 p-2 rounded bg-secondary/50 border border-border flex-1">
                  <RiRobot2Line className="w-4 h-4 text-primary" />
                  <div className="flex-1">
                    <p className="text-xs font-medium">Voting Analyst Agent</p>
                    <p className="text-xs text-muted-foreground">Analyzes milestone voting patterns</p>
                  </div>
                  <Badge variant="outline" className="text-xs px-1.5 py-0">
                    {activeAgentId === VOTING_ANALYST_ID ? (
                      <span className="text-green-600 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />Active</span>
                    ) : (
                      <span className="text-muted-foreground">Idle</span>
                    )}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </main>

        <MilestoneDetailPanel
          milestone={selectedMilestone}
          open={detailOpen}
          onClose={handleCloseDetail}
          onSetActiveAgent={setActiveAgentId}
        />

        <ChatPanel onSetActiveAgent={setActiveAgentId} />
      </div>
    </ErrorBoundary>
  )
}
