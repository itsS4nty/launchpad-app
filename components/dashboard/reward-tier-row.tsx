'use client'

import type { RewardTier } from '@/lib/types'

type RewardTierRowProps = {
  tier: RewardTier
  onChange: (updated: RewardTier) => void
  onDelete: () => void
  onMoveUp: () => void
  onMoveDown: () => void
  isFirst: boolean
  isLast: boolean
}

export function RewardTierRow({ tier, onChange, onDelete, onMoveUp, onMoveDown, isFirst, isLast }: RewardTierRowProps) {
  const isSingle = tier.positionFrom === tier.positionTo

  return (
    <div className="grid gap-3 rounded-xl border border-[#222222] bg-[#111111] p-4 md:grid-cols-[auto_1fr_1fr_1fr_1fr_auto] md:items-center">
      <div className="flex gap-1">
        <button
          onClick={onMoveUp}
          disabled={isFirst}
          className="rounded border border-[#222222] px-2 py-1 text-xs text-[#F5F5F5] disabled:opacity-30"
        >
          ↑
        </button>
        <button
          onClick={onMoveDown}
          disabled={isLast}
          className="rounded border border-[#222222] px-2 py-1 text-xs text-[#F5F5F5] disabled:opacity-30"
        >
          ↓
        </button>
      </div>

      <div>
        <label className="mb-2 block text-xs text-[#666666]">Position</label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={tier.positionFrom}
            onChange={(event) => {
              const next = Number(event.target.value)
              onChange({ ...tier, positionFrom: next, positionTo: isSingle ? next : tier.positionTo })
            }}
            className="w-full rounded-lg border border-[#222222] bg-[#0A0A0A] px-3 py-2 text-sm"
          />
          {isSingle ? null : <span className="text-sm text-[#666666]">to</span>}
          {isSingle ? null : (
            <input
              type="number"
              value={tier.positionTo}
              onChange={(event) => onChange({ ...tier, positionTo: Number(event.target.value) })}
              className="w-full rounded-lg border border-[#222222] bg-[#0A0A0A] px-3 py-2 text-sm"
            />
          )}
        </div>
        <label className="mt-2 inline-flex items-center gap-2 text-xs text-[#666666]">
          <input
            type="checkbox"
            checked={isSingle}
            onChange={(event) => {
              if (event.target.checked) {
                onChange({ ...tier, positionTo: tier.positionFrom })
              } else {
                onChange({ ...tier, positionTo: tier.positionFrom + 1 })
              }
            }}
          />
          Single position
        </label>
      </div>

      <div>
        <label className="mb-2 block text-xs text-[#666666]">Type</label>
        <select
          value={tier.rewardType}
          onChange={(event) => onChange({ ...tier, rewardType: event.target.value as RewardTier['rewardType'] })}
          className="w-full rounded-lg border border-[#222222] bg-[#0A0A0A] px-3 py-2 text-sm"
        >
          <option value="discount">Discount</option>
          <option value="early_access">Early access</option>
          <option value="feature">Feature</option>
          <option value="custom">Custom</option>
        </select>
      </div>

      <div>
        <label className="mb-2 block text-xs text-[#666666]">Description</label>
        <input
          value={tier.rewardDesc}
          onChange={(event) => onChange({ ...tier, rewardDesc: event.target.value })}
          className="w-full rounded-lg border border-[#222222] bg-[#0A0A0A] px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-2 block text-xs text-[#666666]">Coupon code</label>
        {tier.rewardType === 'discount' ? (
          <input
            value={tier.couponCode ?? ''}
            onChange={(event) => onChange({ ...tier, couponCode: event.target.value })}
            className="w-full rounded-lg border border-[#222222] bg-[#0A0A0A] px-3 py-2 text-sm"
          />
        ) : (
          <p className="text-sm text-[#666666]">—</p>
        )}
      </div>

      <button onClick={onDelete} className="rounded border border-[#3A1D1D] px-3 py-2 text-sm text-[#FCA5A5]">
        ×
      </button>
    </div>
  )
}
