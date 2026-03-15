'use client'

import { useState } from 'react'
import { Modal } from '@/components/ui/modal'
import { Spinner } from '@/components/ui/spinner'

interface DeleteModalProps {
  open: boolean
  onClose: () => void
  campaignName: string
  onConfirm: () => Promise<void>
}

export function DeleteModal({
  open,
  onClose,
  campaignName,
  onConfirm,
}: DeleteModalProps) {
  const [loading, setLoading] = useState(false)

  async function handleDelete() {
    setLoading(true)
    try {
      await onConfirm()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose}>
      <h2 className="font-display text-xl text-[#F5F5F5]">
        Delete {campaignName}?
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-[#999999]">
        This will permanently delete the campaign and all associated data
        including signups, reward tiers, and referral data. This cannot be
        undone.
      </p>

      <div className="mt-6 flex gap-3">
        <button
          onClick={onClose}
          disabled={loading}
          className="flex-1 rounded-full border border-[#222222] px-4 py-2.5 text-sm text-[#999999] transition-colors hover:border-[#333333] hover:text-[#F5F5F5] disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          onClick={handleDelete}
          disabled={loading}
          className="flex flex-1 items-center justify-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-400 transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading && <Spinner size="sm" className="text-red-400" />}
          Delete campaign
        </button>
      </div>
    </Modal>
  )
}
