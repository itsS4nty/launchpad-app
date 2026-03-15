'use client'

import { Modal } from '@/components/ui/modal'
import { Spinner } from '@/components/ui/spinner'

type DeleteModalProps = {
  open: boolean
  title?: string
  description?: string
  loading: boolean
  onClose: () => void
  onConfirm: () => void
}

export function DeleteModal({
  open,
  title = 'Delete campaign',
  description = 'This action cannot be undone.',
  loading,
  onClose,
  onConfirm,
}: DeleteModalProps) {
  return (
    <Modal open={open} onClose={onClose}>
      <h2 className="text-xl font-semibold text-[#F5F5F5]">{title}</h2>
      <p className="mt-2 text-sm text-[#666666]">{description}</p>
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
          className="inline-flex items-center gap-2 rounded-full border border-[#7F1D1D] px-5 py-2 text-sm font-medium text-[#FCA5A5]"
          disabled={loading}
        >
          {loading ? <Spinner size="sm" /> : null}
          Delete
        </button>
      </div>
    </Modal>
  )
}
