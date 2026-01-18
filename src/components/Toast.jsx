import { useEffect } from 'react'

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => onClose?.(), toast.durationMs || 3500)
    return () => window.clearTimeout(timeout)
  }, [toast, onClose])

  if (!toast) return null

  return (
    <div className={`toast toast--${toast.type || 'info'}`} role="status" aria-live="polite">
      <div className="toast__content">
        <div className="toast__title">{toast.title}</div>
        {toast.message ? <div className="toast__message">{toast.message}</div> : null}
      </div>
      <button className="toast__close" type="button" onClick={() => onClose?.()}>
        Cerrar
      </button>
    </div>
  )
}

