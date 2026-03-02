'use client'

import { useState } from 'react'
import { RiExternalLinkLine, RiArrowUpLine, RiArrowDownLine } from 'react-icons/ri'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'

interface Transaction {
  date: string
  action: string
  amount: number
  txnId: string
}

interface TransactionHistoryProps {
  useSample: boolean
}

const sampleTransactions: Transaction[] = [
  { date: '2025-12-15', action: 'Milestone 1 Release', amount: 10000, txnId: 'TXNID7A8B9C0D1E2F3G4H5I6J7K8L9M0N1O2P3Q4R5S6' },
  { date: '2025-12-01', action: 'Grant Funding Received', amount: 50000, txnId: 'TXNID1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0' },
  { date: '2025-11-20', action: 'Contract Deployment', amount: 0, txnId: 'TXNID2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1' },
  { date: '2025-11-15', action: 'Grant Agreement Signed', amount: 0, txnId: 'TXNID3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2' },
]

function truncateTxn(id: string) {
  if (id.length <= 14) return id
  return `${id.slice(0, 8)}...${id.slice(-6)}`
}

export default function TransactionHistory({ useSample }: TransactionHistoryProps) {
  const [sortAsc, setSortAsc] = useState(false)

  if (!useSample) {
    return (
      <Card className="border border-border shadow-none">
        <CardHeader className="p-3 pb-2">
          <CardTitle className="text-sm font-semibold">Transaction History</CardTitle>
        </CardHeader>
        <CardContent className="p-3 pt-0">
          <p className="text-xs text-muted-foreground">Enable Sample Data to view transactions.</p>
        </CardContent>
      </Card>
    )
  }

  const sorted = [...sampleTransactions].sort((a, b) => {
    const da = new Date(a.date).getTime()
    const db = new Date(b.date).getTime()
    return sortAsc ? da - db : db - da
  })

  return (
    <Card className="border border-border shadow-none">
      <CardHeader className="p-3 pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold">Transaction History</CardTitle>
          <span className="text-xs text-muted-foreground">{sorted.length} transactions</span>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="h-8 px-3 text-xs cursor-pointer select-none" onClick={() => setSortAsc(!sortAsc)}>
                <span className="flex items-center gap-1">
                  Date
                  {sortAsc ? <RiArrowUpLine className="w-3 h-3" /> : <RiArrowDownLine className="w-3 h-3" />}
                </span>
              </TableHead>
              <TableHead className="h-8 px-3 text-xs">Action</TableHead>
              <TableHead className="h-8 px-3 text-xs text-right">Amount</TableHead>
              <TableHead className="h-8 px-3 text-xs">Txn ID</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((tx, idx) => (
              <TableRow key={idx}>
                <TableCell className="p-2 px-3 text-xs font-mono">{tx.date}</TableCell>
                <TableCell className="p-2 px-3 text-xs">{tx.action}</TableCell>
                <TableCell className="p-2 px-3 text-xs text-right font-mono">
                  {tx.amount > 0 ? `${tx.amount.toLocaleString()} ALGO` : '--'}
                </TableCell>
                <TableCell className="p-2 px-3 text-xs">
                  <a
                    href={`https://algoexplorer.io/tx/${tx.txnId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline font-mono inline-flex items-center gap-1"
                  >
                    {truncateTxn(tx.txnId)}
                    <RiExternalLinkLine className="w-3 h-3" />
                  </a>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
