'use client'

import { useMemo, useState } from 'react'
import type { Signup } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { timeAgo, objectsToCsvBlob, downloadBlob } from '@/lib/utils'

interface SignupsTableProps {
  signups: Signup[]
  campaignJumpSize: number
  campaignSlug?: string
}

type SortKey = 'effectivePosition' | 'referralCount' | 'joinedAt'
type SortDir = 'asc' | 'desc'

const PAGE_SIZE = 25

export function SignupsTable({ signups, campaignJumpSize, campaignSlug }: SignupsTableProps) {
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('effectivePosition')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [page, setPage] = useState(0)

  const maxReferrals = useMemo(
    () => Math.max(1, ...signups.map((s) => s.referralCount)),
    [signups],
  )

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return signups.filter(
      (s) =>
        s.email.toLowerCase().includes(q) ||
        (s.name?.toLowerCase().includes(q) ?? false),
    )
  }, [signups, search])

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1
      if (sortKey === 'joinedAt') {
        return mul * (new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime())
      }
      return mul * ((a[sortKey] as number) - (b[sortKey] as number))
    })
  }, [filtered, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const paginated = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
    setPage(0)
  }

  function handleExportCSV() {
    const columns = [
      'effectivePosition',
      'email',
      'name',
      'referralCount',
      'refCode',
      'referredBy',
      'joinedAt',
    ]
    const blob = objectsToCsvBlob(
      sorted as unknown as Record<string, unknown>[],
      columns,
    )
    downloadBlob(blob, `${campaignSlug ?? 'signups'}-export.csv`)
  }

  function sortIndicator(key: SortKey) {
    if (sortKey !== key) return ''
    return sortDir === 'asc' ? ' ↑' : ' ↓'
  }

  return (
    <div>
      {/* Controls */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(0)
          }}
          placeholder="Search by email or name…"
          className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-2.5 text-sm text-[#F5F5F5] placeholder-[#444444] outline-none transition-colors focus:border-[#E8FF59] sm:max-w-xs"
        />
        <button
          onClick={handleExportCSV}
          className="shrink-0 rounded-xl border border-[#222222] px-4 py-2.5 text-xs text-[#666666] transition-colors hover:border-[#333333] hover:text-[#F5F5F5]"
        >
          Export CSV
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#222222]">
        <table className="w-full min-w-160 text-left text-sm">
          <thead>
            <tr className="border-b border-[#222222] bg-[#0D0D0D]">
              <th
                className="cursor-pointer px-4 py-3 text-xs font-medium text-[#666666] transition-colors hover:text-[#999999]"
                onClick={() => toggleSort('effectivePosition')}
              >
                # Position{sortIndicator('effectivePosition')}
              </th>
              <th className="px-4 py-3 text-xs font-medium text-[#666666]">Email</th>
              <th className="px-4 py-3 text-xs font-medium text-[#666666]">Name</th>
              <th
                className="cursor-pointer px-4 py-3 text-xs font-medium text-[#666666] transition-colors hover:text-[#999999]"
                onClick={() => toggleSort('referralCount')}
                title={`Each referral = ${campaignJumpSize} spots`}
              >
                Referrals{sortIndicator('referralCount')}
              </th>
              <th className="px-4 py-3 text-xs font-medium text-[#666666]">Source</th>
              <th
                className="cursor-pointer px-4 py-3 text-xs font-medium text-[#666666] transition-colors hover:text-[#999999]"
                onClick={() => toggleSort('joinedAt')}
              >
                Joined{sortIndicator('joinedAt')}
              </th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-sm text-[#666666]">
                  {search ? 'No matching signups found.' : 'No signups yet.'}
                </td>
              </tr>
            ) : (
              paginated.map((signup) => (
                <tr
                  key={signup.id}
                  className="border-b border-[#1A1A1A] last:border-b-0 transition-colors hover:bg-[#0D0D0D]"
                >
                  <td className="px-4 py-3">
                    <span
                      className={`font-mono text-sm font-medium ${
                        signup.effectivePosition <= 10
                          ? 'text-[#E8FF59]'
                          : 'text-[#F5F5F5]'
                      }`}
                    >
                      #{signup.effectivePosition}
                    </span>
                  </td>
                  <td className="max-w-50 truncate px-4 py-3 text-[#F5F5F5]">
                    {signup.email}
                  </td>
                  <td className="px-4 py-3 text-[#999999]">
                    {signup.name ?? '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#F5F5F5]">
                        {signup.referralCount}
                      </span>
                      <div className="h-1.5 w-16 rounded-full bg-[#222222]">
                        <div
                          className="h-full rounded-full bg-[#E8FF59]"
                          style={{
                            width: `${(signup.referralCount / maxReferrals) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {signup.referredBy ? (
                      <Badge variant="blue">Referred</Badge>
                    ) : (
                      <Badge variant="gray">Organic</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#666666]">
                    {timeAgo(signup.joinedAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs text-[#666666]">
            Page {page + 1} of {totalPages} · {sorted.length} signups
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="rounded-lg border border-[#222222] px-3 py-1.5 text-xs text-[#666666] transition-colors hover:border-[#333333] hover:text-[#F5F5F5] disabled:opacity-30"
            >
              ← Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="rounded-lg border border-[#222222] px-3 py-1.5 text-xs text-[#666666] transition-colors hover:border-[#333333] hover:text-[#F5F5F5] disabled:opacity-30"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function SignupsTableSkeleton() {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#222222]">
      <div className="w-full min-w-160">
        <div className="border-b border-[#222222] bg-[#0D0D0D] px-4 py-3">
          <div className="flex gap-16">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-3 w-16 animate-pulse rounded bg-[#222222]" />
            ))}
          </div>
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="border-b border-[#1A1A1A] px-4 py-3">
            <div className="flex gap-16">
              {Array.from({ length: 6 }).map((_, j) => (
                <div key={j} className="h-3 w-20 animate-pulse rounded bg-[#1A1A1A]" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
