import { Suspense, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

//overlay for every dialog (edit form, confirm, conflict):
// - portal to <body> so it isn't clipped by the card's fixed height or moved by its drag transform
// - Suspense shows a fallback while a lazy dialog's code downloads
// - focus trap: Tab / Shift+Tab cycle inside the dialog, Escape closes it,
//   and focus goes back to the button that opened it
export const Modal = ({ children, onClose, label = 'Dialog', role = 'dialog' }) => {
  const boxRef = useRef(null)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    const opener = document.activeElement
    const box = boxRef.current
    const focusables = () => [...box.querySelectorAll(FOCUSABLE)]

    //the lazy content may not be there yet, so focus the box first, then the first field once it loads
    box.focus()
    const observer = new MutationObserver(() => {
      if (box.contains(document.activeElement) && document.activeElement !== box) return
      focusables()[0]?.focus()
    })
    observer.observe(box, { childList: true, subtree: true })
    focusables()[0]?.focus()

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current()
        return
      }
      if (e.key !== 'Tab') return
      const items = focusables()
      if (items.length === 0) {
        e.preventDefault()
        return
      }
      const first = items[0],
        last = items[items.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey, true) // capture: runs before the overlay's stopPropagation
    return () => {
      observer.disconnect()
      document.removeEventListener('keydown', onKey, true)
      opener?.focus?.()
    }
  }, [])

  return createPortal(
    // stopPropagation: react events bubble through portals, this stops them from starting a card drag
    // (the overlay itself is only a mouse shortcut to close; keyboard users have Escape)
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-2"
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={boxRef}
        role={role}
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className="bg-white dark:bg-gray-900 rounded-2xl max-h-full overflow-y-auto w-full max-w-md outline-none"
      >
        <Suspense
          fallback={
            <p role="status" className="p-4 subtext">
              Loading...
            </p>
          }
        >
          {children}
        </Suspense>
      </div>
    </div>,
    document.body,
  )
}
