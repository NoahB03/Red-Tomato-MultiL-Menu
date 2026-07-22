import { useCallback, useRef } from 'react'

// Returns a *callback ref* (not a plain ref) — this matters because the
// bar it's attached to only exists once its data has loaded from Supabase.
// A plain useRef + useEffect only runs once on mount, which is too early
// if the element doesn't exist yet. A callback ref re-fires every time
// React actually attaches the DOM node, whenever that happens to be.
export function useHorizontalWheelScroll() {
  const cleanupRef = useRef(null)

  const scrollRef = useCallback((el) => {
    if (cleanupRef.current) {
      cleanupRef.current()
      cleanupRef.current = null
    }
    if (!el) return

    function onWheel(e) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        el.scrollLeft += e.deltaY
        e.preventDefault()
      }
    }

    let isDown = false
    let startX = 0
    let startScroll = 0
    let moved = false

    function onPointerDown(e) {
      isDown = true
      moved = false
      startX = e.pageX
      startScroll = el.scrollLeft
      el.style.cursor = 'grabbing'
    }
    function onPointerMove(e) {
      if (!isDown) return
      const dx = e.pageX - startX
      if (Math.abs(dx) > 3) moved = true
      el.scrollLeft = startScroll - dx
    }
    function endDrag() {
      isDown = false
      el.style.cursor = ''
    }
    function onClickCapture(e) {
      if (moved) {
        e.stopPropagation()
        e.preventDefault()
      }
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', endDrag)
    el.addEventListener('pointerleave', endDrag)
    el.addEventListener('click', onClickCapture, true)

    cleanupRef.current = () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', endDrag)
      el.removeEventListener('pointerleave', endDrag)
      el.removeEventListener('click', onClickCapture, true)
    }
  }, [])

  return scrollRef
}
