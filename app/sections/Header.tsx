'use client'

import { RiStackLine, RiWallet3Line } from 'react-icons/ri'
import { Badge } from '@/components/ui/badge'

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-card border-b border-border">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-7 h-7 bg-primary text-primary-foreground rounded">
            <RiStackLine className="w-4 h-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-foreground">GrantFlow</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-muted-foreground">Alex Thompson</span>
          <Badge variant="outline" className="text-xs font-mono flex items-center gap-1 px-2 py-0.5">
            <RiWallet3Line className="w-3 h-3" />
            ALGO...X7K9
          </Badge>
        </div>
      </div>
    </header>
  )
}
