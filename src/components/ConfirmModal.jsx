export default function ConfirmModal({ open, message, onConfirm, onCancel }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 bg-[rgba(35,33,29,0.55)] flex items-center justify-center z-50 p-4">
      <div className="bg-cream w-full max-w-sm rounded-2xl shadow-2xl p-6">
        <h2 className="font-bold text-lg mb-1">Are you sure?</h2>
        <p className="text-ink-soft text-sm mb-5">{message}</p>
        <div className="flex gap-2.5 flex-wrap">
          <button
            onClick={onConfirm}
            className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-transparent text-brick-deep border border-brick-deep/30"
          >
            Yes, continue
          </button>
          <button
            onClick={onCancel}
            className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-transparent text-ink-soft border border-black/10"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
