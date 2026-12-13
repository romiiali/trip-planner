import { Suspense, useEffect } from 'react'
import { createPortal } from 'react-dom'

//overlay for the lazy modals: portal to <body> so it isn't clipped by the card's fixed height
//or moved by its drag transform, Suspense shows a fallback while the lazy chunk loads
export const Modal = ({children, onClose}) => {
  useEffect(()=>{
    const onKey = (e)=>{ if(e.key==='Escape') onClose() }
    window.addEventListener('keydown',onKey)
    return ()=> window.removeEventListener('keydown',onKey)
  },[onClose])

  return createPortal(
    // stopPropagation: react events bubble through portals, this stops them from starting a card drag
    <div className='fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-2'
      onPointerDown={e=>e.stopPropagation()} onKeyDown={e=>e.stopPropagation()}
      onClick={e=>{ if(e.target===e.currentTarget) onClose() }}>
      <div role='dialog' aria-modal='true' className='bg-white dark:bg-gray-900 rounded-2xl max-h-full overflow-y-auto w-full max-w-md'>
        <Suspense fallback={<p className='p-4 subtext'>Loading...</p>}>
          {children}
        </Suspense>
      </div>
    </div>,
    document.body
  )
}
