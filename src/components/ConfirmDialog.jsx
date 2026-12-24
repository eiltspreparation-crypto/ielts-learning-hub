import { useEffect, useId, useRef } from 'react'

/** Dialog konfirmasi. Tampilkan dengan merender komponen ini; Esc sama dengan batal. */
export default function ConfirmDialog({ title, children, confirmLabel, cancelLabel = 'Batal', onConfirm, onCancel }) {
  const ref = useRef(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); onCancel() }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-slate-200 bg-white p-5 text-slate-800 shadow-xl backdrop:bg-slate-900/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
      <h2 id={titleId} className="text-lg font-semibold">{title}</h2>
      <div className="mt-2 space-y-1 text-sm text-slate-600 dark:text-slate-300">{children}</div>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={onCancel} autoFocus>{cancelLabel}</button>
        <button type="button" className="btn-primary" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </dialog>
  )
}
