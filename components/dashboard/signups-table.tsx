'use client'

import { useMemo, useState } from 'react'
import { formatRelativeTime } from '@/lib/utils'
import type { Signup } from '@/lib/types'

type SortKey = 'position' | 'referrals' | 'joined'

type SignupsTableProps = {
  signups: Signup[]
  campaignJumpSize: number
  campaignSlug?: string
}

const PAGE_SIZE = 25

export function SignupsTable({ signups, campaignJumpSize, campaignSlug = 'campaign' }: SignupsTableProps) {
  const [query, setQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortKey>('position')
  const [sortAsc, setSortAsc] = useState(true)
  const [page, setPage] = useState(1)

  const filteredSorted = useMemo(() => {
    const filtered = signups.filter((signup) => signup.email.toLowerCase().includes(query.toLowerCase()))

    const sorted = [...filtered].sort((left, right) => {
      if (sortBy === 'position') {
        return left.effectivePosition - right.effectivePosition
      }
      if (sortBy === 'referrals') {
        return left.referralCount - right.referralCount
      }
      return new Date(left.joinedAt).getTime() - new Date(right.joinedAt).getTime()
    })

    return sortAsc ? sorted : sorted.reverse()
  }, [query, signups, sortAsc, sortBy])

  const maxCount = Math.max(1, ...filteredSorted.map((signup) => signup.referralCount))
  const totalPages = Math.max(1, Math.ceil(filteredSorted.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageRows = filteredSorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const toggleSort = (key: SortKey) => {
    if (key === sortBy) {
      setSortAsc((current) => !current)
      return
    }
    setSortBy(key)
    setSortAsc(true)
  }

  const exportCsv = () => {
    const header = ['Position', 'Email', 'Name', 'Referrals', 'Source', 'Joined']
    const rows = filteredSorted.map((signup) => [
      signup.effectivePosition,
      signup.email,
      signup.name ?? '—',
      signup.referralCount,
      signup.referredBy ? 'Referred' : 'Organic',
      signup.joinedAt,
    ])

    const csv = [header, ...rows]
      .map((row) => row.map((value) => `\"${String(value).replace(/\"/g, '""')}\"`).join(','))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${campaignSlug}-signups.csv`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  if (signups.length === 0) {
    return (
      <div className="rounded-2xl border border-[#222222] bg-[#111111] p-8 text-center text-[#666666]">
        No signups yet.
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-[#222222] bg-[#111111] p-4 md:p-5">
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <input
          placeholder="Search by email"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setPage(1)
          }}
          className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-3 py-2 text-sm md:max-w-xs"
        />
        <button onClick={exportCsv} className="rounded-full border border-[#222222] px-4 py-2 text-sm text-[#F5F5F5]">
          Export CSV
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-205 w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#222222] text-[#666666]">
              <th className="pb-3 pr-3">
                <button onClick={() => toggleSort('position')}>Position</button>
              </th>
              <th className="pb-3 pr-3">Email</th>
              <th className="pb-3 pr-3">Name</th>
              <th className="pb-3 pr-3">
                <button onClick={() => toggleSort('referrals')}>Referrals</button>
              </th>
              <th className="pb-3 pr-3">Source</th>
              <th className="pb-3 pr-0">
                <button onClick={() => toggleSort('joined')}>Joined</button>
              </th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((signup) => (
              <tr key={signup.id} className="border-b border-[#1A1A1A]">
                <td className="py-3 pr-3 font-mono text-sm">
                  <span className={signup.effectivePosition <= 10 ? 'text-[#E8FF59]' : 'text-[#F5F5F5]'}>
                    #{signup.effectivePosition}
                  </span>
                </td>
                <td className="max-w-55 truncate py-3 pr-3 text-[#F5F5F5]">{signup.email}</td>
                <td className="py-3 pr-3 text-[#F5F5F5]">{signup.name ?? '—'}</td>
                <td className="py-3 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="w-8 text-[#F5F5F5]">{signup.referralCount}</span>
                    <span className="h-1.5 w-20 rounded-full bg-[#1F1F1F]">
                      <span
                        className="block h-full rounded-full bg-[#E8FF59]"
                        style={{ width: `${(signup.referralCount / maxCount) * 100}%` }}
                      />
                    </span>
                  </div>
                </td>
                <td className="py-3 pr-3">
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${
                      signup.referredBy ? 'bg-[#231A0A] text-[#D9A441]' : 'bg-[#161616] text-[#666666]'
                    }`}
                  >
                    {signup.referredBy ? 'Referred' : 'Organic'}
                  </span>
                </td>
                <td className="py-3 pr-0 text-[#666666]">{formatRelativeTime(signup.joinedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-[#666666]">
        <span>
          Page {safePage} of {totalPages} · Jump size {campaignJumpSize}
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={safePage <= 1}
            className="rounded-full border border-[#222222] px-3 py-1.5 disabled:opacity-30"
          >
            Prev
          </button>
          <button
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
            disabled={safePage >= totalPages}
            className="rounded-full border border-[#222222] px-3 py-1.5 disabled:opacity-30"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}
