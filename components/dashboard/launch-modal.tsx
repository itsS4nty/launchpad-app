'use client'

import { Modal } from '@/components/ui/modal'
import { Spinner } from '@/components/ui/spinner'

type LaunchModalProps = {
  open: boolean
  campaignName: string
  loading: boolean
  onClose: () => void
  onConfirm: () => void
}

export function LaunchModal({ open, campaignName, loading, onClose, onConfirm }: LaunchModalProps) {
  return (
    <Modal open={open} onClose={onClose}>
      <h2 className="text-xl font-semibold text-[#F5F5F5]">Launch {campaignName}</h2>
      <p className="mt-2 text-sm text-[#666666]">
        This will freeze all positions and trigger reward delivery emails. This cannot be undone.
      </p>
      <div className="mt-6 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="rounded-full border border-[#222222] px-4 py-2 text-sm text-[#F5F5F5]"
          disabled={loading}
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="inline-flex items-center gap-2 rounded-full bg-[#E8FF59] px-5 py-2 text-sm font-medium text-black"
          disabled={loading}
        >
          {loading ? <Spinner size="sm" /> : null}
          Launch now
        </button>
      </div>
    </Modal>
  )
}
