import { useEffect, useState } from 'react'

export const TEXT_SCALES = [1, 1.15, 1.3, 1.5]

export function useTextScale(storageKey) {
  const [scaleIdx, setScaleIdx] = useState(() => {
    const saved = localStorage.getItem(storageKey)
    return saved ? parseInt(saved, 10) : 0
  })

  useEffect(() => {
    localStorage.setItem(storageKey, String(scaleIdx))
  }, [scaleIdx, storageKey])

  return [scaleIdx, setScaleIdx]
}
