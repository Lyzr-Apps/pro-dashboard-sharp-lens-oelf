'use client'

import { useState } from 'react'
import { RiCheckLine, RiArrowRightSLine } from 'react-icons/ri'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader,
  AlertDialogTitle, AlertDialogDescription, AlertDialogFooter,
  AlertDialogAction, AlertDialogCancel,
} from '@/components/ui/alert-dialog'

export interface Milestone {
  id: number
  name: string
  amount: number
  votesFor: number
  votesTotal: number
  status: 'approved' | 'voting' | 'pending'
  released: boolean
  releaseDate: string | null
}

interface MilestoneTrackerProps {
  milestones: Milestone[]
  useSample: boolean
  onSelectMilestone: (m: Milestone) => void
  onReleaseFunds: (id: number) => void
}

function statusBadge(status: string) {
  if (status === 'approved') return <Badge className="bg-green-100 text-green-700 hover:bg-green-100 text-xs px-1.5 py-0">Approved</Badge>
  if (status === 'voting') return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 text-xs px-1.5 py-0">Voting</Badge>
  return <Badge className="bg-gray-100 text-gray-500 hover:bg-gray-100 text-xs px-1.5 py-0">Pending</Badge>
}

function VoteBar({ votesFor, votesTotal }: { votesFor: number; votesTotal: number }) {
  const pct = votesTotal > 0 ? (votesFor / votesTotal) * 100 : 0
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-12 h-1.5 bg-secondary rounded-full overflow-hidden">
        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-muted-foreground font-mono">{votesFor}/{votesTotal}</span>
    </div>
  )
}

export default function MilestoneTracker({ milestones, useSample, onSelectMilestone, onReleaseFunds }: MilestoneTrackerProps) {
  const [releaseSuccess, setReleaseSuccess] = useState<number | null>(null)

  const handleRelease = (id: number) => {
    onReleaseFunds(id)
    setReleaseSuccess(id)
    setTimeout(() => setReleaseSuccess(null), 3000)
  }

  if (!useSample) {
    return (
      <Card className="border border-border shadow-none">
        <CardHeader className="p-3 pb-2">
          <CardTitle className="text-sm font-semibold">Milestone Tracker</CardTitle>
        </CardHeader>
        <CardContent className="p-3 pt-0">
          <p className="text-xs text-muted-foreground">Enable Sample Data to view milestone details.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border border-border shadow-none">
      <CardHeader className="p-3 pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold">Milestone Tracker</CardTitle>
          <span className="text-xs text-muted-foreground">{milestones.length} milestones</span>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {releaseSuccess !== null && (
          <div className="mx-3 mb-2 p-2 bg-green-50 border border-green-200 rounded text-xs text-green-700 flex items-center gap-1">
            <RiCheckLine className="w-3.5 h-3.5" />
            Funds released successfully. Txn: <span className="font-mono">TXNMOCK...R3LS</span>
          </div>
        )}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="h-8 px-3 text-xs">#</TableHead>
              <TableHead className="h-8 px-3 text-xs">Milestone</TableHead>
              <TableHead className="h-8 px-3 text-xs text-right">Amount</TableHead>
              <TableHead className="h-8 px-3 text-xs">Votes</TableHead>
              <TableHead className="h-8 px-3 text-xs">Status</TableHead>
              <TableHead className="h-8 px-3 text-xs">Action</TableHead>
              <TableHead className="h-8 px-3 text-xs w-8"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.isArray(milestones) && milestones.map((m) => (
              <TableRow key={m.id} className="cursor-pointer" onClick={() => onSelectMilestone(m)}>
                <TableCell className="p-2 px-3 text-xs font-mono">{m.id}</TableCell>
                <TableCell className="p-2 px-3 text-xs font-medium">{m.name}</TableCell>
                <TableCell className="p-2 px-3 text-xs text-right font-mono">{m.amount.toLocaleString()} ALGO</TableCell>
                <TableCell className="p-2 px-3"><VoteBar votesFor={m.votesFor} votesTotal={m.votesTotal} /></TableCell>
                <TableCell className="p-2 px-3">{statusBadge(m.status)}</TableCell>
                <TableCell className="p-2 px-3" onClick={(e) => e.stopPropagation()}>
                  {m.released ? (
                    <span className="text-xs text-green-600 flex items-center gap-0.5"><RiCheckLine className="w-3 h-3" />Released</span>
                  ) : m.status === 'approved' ? (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" className="h-6 text-xs px-2 animate-pulse">Release</Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Confirm Fund Release</AlertDialogTitle>
                          <AlertDialogDescription>
                            Release {m.amount.toLocaleString()} ALGO for &quot;{m.name}&quot;? This action will be recorded on-chain.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleRelease(m.id)}>Confirm Release</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  ) : (
                    <span className="text-xs text-muted-foreground">--</span>
                  )}
                </TableCell>
                <TableCell className="p-2 px-3">
                  <RiArrowRightSLine className="w-4 h-4 text-muted-foreground" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
