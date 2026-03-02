'use client'

import { RiCoinLine, RiSendPlaneLine, RiLockLine, RiTimeLine } from 'react-icons/ri'
import { Card, CardContent } from '@/components/ui/card'

interface OverviewCardsProps {
  useSample: boolean
}

export default function OverviewCards({ useSample }: OverviewCardsProps) {
  const cards = useSample
    ? [
        { label: 'Total Funds', value: '50,000 ALGO', icon: RiCoinLine, color: 'text-primary' },
        { label: 'Released Funds', value: '20,000 ALGO', icon: RiSendPlaneLine, color: 'text-green-600' },
        { label: 'Remaining Funds', value: '30,000 ALGO', icon: RiLockLine, color: 'text-muted-foreground' },
        { label: 'Current Stage', value: 'Milestone 2 - Voting', icon: RiTimeLine, color: 'text-amber-600' },
      ]
    : [
        { label: 'Total Funds', value: '--', icon: RiCoinLine, color: 'text-primary' },
        { label: 'Released Funds', value: '--', icon: RiSendPlaneLine, color: 'text-green-600' },
        { label: 'Remaining Funds', value: '--', icon: RiLockLine, color: 'text-muted-foreground' },
        { label: 'Current Stage', value: '--', icon: RiTimeLine, color: 'text-amber-600' },
      ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <Card key={card.label} className="border border-border shadow-none">
            <CardContent className="p-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium mb-1">{card.label}</p>
                  <p className="text-lg font-semibold tracking-tight">{card.value}</p>
                </div>
                <div className={`p-1.5 rounded bg-secondary ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
