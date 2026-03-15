'use client'

import type { RewardTier } from '@/lib/types'

interface RewardTierRowProps {
  tier: RewardTier
  onChange: (updated: RewardTier) => void
  onDelete: () => void
  onMoveUp: () => void
  onMoveDown: () => void
  isFirst: boolean
  isLast: boolean
}

const rewardTypes: { value: RewardTier['rewardType']; label: string }[] = [
  { value: 'discount', label: 'Discount' },
  { value: 'early_access', label: 'Early Access' },
  { value: 'feature', label: 'Feature' },
  { value: 'custom', label: 'Custom' },
]

export function RewardTierRow({
  tier,
  onChange,
  onDelete,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}: RewardTierRowProps) {
  const isSingle = tier.positionFrom === tier.positionTo

  function update(fields: Partial<RewardTier>) {
    onChange({ ...tier, ...fields })
  }

  function toggleSingle(checked: boolean) {
    if (checked) {
      update({ positionTo: tier.positionFrom })
    } else {
      update({ positionTo: tier.positionFrom + 9 })
    }
  }

  return (
    <div className="rounded-xl border border-[#222222] bg-[#111111] p-4">
      <div className="flex flex-wrap items-start gap-3">
        {/* Reorder buttons */}
        <div className="flex flex-col gap-1">
          <button
            onClick={onMoveUp}
            disabled={isFirst}
            className="rounded-md px-1.5 py-0.5 text-xs text-[#666666] transition-colors hover:bg-[#222222] hover:text-[#F5F5F5] disabled:opacity-20"
          >
            ↑
          </button>
          <button
            onClick={onMoveDown}
            disabled={isLast}
            className="rounded-md px-1.5 py-0.5 text-xs text-[#666666] transition-colors hover:bg-[#222222] hover:text-[#F5F5F5] disabled:opacity-20"
          >
            ↓
          </button>
        </div>

        {/* Position range */}
        <div className="flex flex-col gap-1.5">
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={isSingle}
              onChange={(e) => toggleSingle(e.target.checked)}
              className="accent-[#E8FF59]"
            />
            <span className="text-xs text-[#666666]">Single position</span>
          </label>

          <div className="flex items-center gap-1.5">
            <span className="text-xs text-[#666666]">#</span>
            <input
              type="number"
              min={1}
              value={tier.positionFrom}
              onChange={(e) => {
                const v = Math.max(1, parseInt(e.target.value) || 1)
                update({
                  positionFrom: v,
                  ...(isSingle ? { positionTo: v } : {}),
                })
              }}
              className="w-16 rounded-lg border border-[#222222] bg-[#0A0A0A] px-2 py-1.5 text-xs text-[#F5F5F5] outline-none focus:border-[#E8FF59]"
            />
            {!isSingle && (
              <>
                <span className="text-xs text-[#666666]">to #</span>
                <input
                  type="number"
                  min={tier.positionFrom}
                  value={tier.positionTo}
                  onChange={(e) =>
                    update({
                      positionTo: Math.max(
                        tier.positionFrom,
                        parseInt(e.target.value) || tier.positionFrom,
                      ),
                    })
                  }
                  className="w-16 rounded-lg border border-[#222222] bg-[#0A0A0A] px-2 py-1.5 text-xs text-[#F5F5F5] outline-none focus:border-[#E8FF59]"
                />
              </>
            )}
          </div>
        </div>

        {/* Reward type */}
        <div className="flex flex-col gap-1">
          <span className="text-xs text-[#666666]">Type</span>
          <select
            value={tier.rewardType}
            onChange={(e) =>
              update({ rewardType: e.target.value as RewardTier['rewardType'] })
            }
            className="rounded-lg border border-[#222222] bg-[#0A0A0A] px-2 py-1.5 text-xs text-[#F5F5F5] outline-none focus:border-[#E8FF59]"
          >
            {rewardTypes.map((rt) => (
              <option key={rt.value} value={rt.value}>
                {rt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div className="flex min-w-35 flex-1 flex-col gap-1">
          <span className="text-xs text-[#666666]">Description</span>
          <input
            type="text"
            value={tier.rewardDesc}
            onChange={(e) => update({ rewardDesc: e.target.value })}
            placeholder="e.g. 30% off forever"
            className="rounded-lg border border-[#222222] bg-[#0A0A0A] px-2 py-1.5 text-xs text-[#F5F5F5] placeholder-[#444444] outline-none focus:border-[#E8FF59]"
          />
        </div>

        {/* Coupon code — only for discount type */}
        {tier.rewardType === 'discount' && (
          <div className="flex min-w-25 flex-col gap-1">
            <span className="text-xs text-[#666666]">Coupon</span>
            <input
              type="text"
              value={tier.couponCode ?? ''}
              onChange={(e) => update({ couponCode: e.target.value || null })}
              placeholder="CODE"
              className="rounded-lg border border-[#222222] bg-[#0A0A0A] px-2 py-1.5 font-mono text-xs text-[#F5F5F5] placeholder-[#444444] outline-none focus:border-[#E8FF59]"
            />
          </div>
        )}

        {/* Delete */}
        <button
          onClick={onDelete}
          className="mt-4 rounded-lg p-1.5 text-[#666666] transition-colors hover:bg-[#220B0B] hover:text-red-400"
          title="Delete tier"
        >
          ✕
        </button>
      </div>
    </div>
  )
}
