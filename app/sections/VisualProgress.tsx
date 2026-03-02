'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'

interface VisualProgressProps {
  useSample: boolean
}

const CHART_COLORS = [
  'hsl(220, 75%, 50%)',
  'hsl(160, 65%, 40%)',
  'hsl(280, 55%, 55%)',
  'hsl(35, 80%, 50%)',
  'hsl(0, 70%, 50%)',
]

const milestoneData = [
  { name: 'Project Setup', value: 10000, status: 'released' },
  { name: 'Smart Contracts', value: 15000, status: 'voting' },
  { name: 'Frontend', value: 12000, status: 'pending' },
  { name: 'Security Audit', value: 8000, status: 'pending' },
  { name: 'Documentation', value: 5000, status: 'pending' },
]

export default function VisualProgress({ useSample }: VisualProgressProps) {
  if (!useSample) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Card className="border border-border shadow-none">
          <CardHeader className="p-3 pb-2">
            <CardTitle className="text-sm font-semibold">Funding Progress</CardTitle>
          </CardHeader>
          <CardContent className="p-3 pt-0">
            <p className="text-xs text-muted-foreground">Enable Sample Data to view progress.</p>
          </CardContent>
        </Card>
        <Card className="border border-border shadow-none">
          <CardHeader className="p-3 pb-2">
            <CardTitle className="text-sm font-semibold">Fund Distribution</CardTitle>
          </CardHeader>
          <CardContent className="p-3 pt-0">
            <p className="text-xs text-muted-foreground">Enable Sample Data to view chart.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const releasedPct = 40
  const lockedPct = 60

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <Card className="border border-border shadow-none">
        <CardHeader className="p-3 pb-2">
          <CardTitle className="text-sm font-semibold">Funding Progress</CardTitle>
        </CardHeader>
        <CardContent className="p-3 pt-0 space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Released ({releasedPct}%)</span>
            <span>Locked ({lockedPct}%)</span>
          </div>
          <div className="w-full h-3 bg-secondary rounded-full overflow-hidden flex">
            <div className="h-full bg-green-500 transition-all" style={{ width: `${releasedPct}%` }} />
            <div className="h-full bg-muted" style={{ width: `${lockedPct}%` }} />
          </div>
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span>20,000 ALGO released</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-muted-foreground/30" />
              <span>30,000 ALGO locked</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-border shadow-none">
        <CardHeader className="p-3 pb-2">
          <CardTitle className="text-sm font-semibold">Fund Distribution</CardTitle>
        </CardHeader>
        <CardContent className="p-3 pt-0">
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={milestoneData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={65}
                  dataKey="value"
                  paddingAngle={2}
                  stroke="none"
                >
                  {milestoneData.map((_, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ fontSize: '11px', borderRadius: '2px', border: '1px solid hsl(220,15%,88%)' }}
                  formatter={(value: number) => [`${value.toLocaleString()} ALGO`, '']}
                />
                <Legend
                  wrapperStyle={{ fontSize: '10px' }}
                  iconSize={8}
                  formatter={(value: string) => <span className="text-xs text-foreground">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
