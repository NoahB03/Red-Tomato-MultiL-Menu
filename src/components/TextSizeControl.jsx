import { useState } from 'react'
import { TEXT_SCALES } from '../hooks/useTextScale'

export default function TextSizeControl({ scaleIdx, setScaleIdx }) {
  const [showTextControls, setShowTextControls] = useState(false)

  return (
    <div className="fixed bottom-5 right-5 z-40" style={{ zoom: 1 }}>
      {showTextControls ? (
        <div className="bg-ink text-cream rounded-full shadow-lg flex items-center gap-1 px-1.5 py-1.5">
          <button
            onClick={() => setScaleIdx((i) => Math.max(0, i - 1))}
            disabled={scaleIdx === 0}
            className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold disabled:opacity-30"
            aria-label="Decrease text size"
          >
            A−
          </button>
          <span className="text-xs w-9 text-center opacity-80">{Math.round(TEXT_SCALES[scaleIdx] * 100)}%</span>
          <button
            onClick={() => setScaleIdx((i) => Math.min(TEXT_SCALES.length - 1, i + 1))}
            disabled={scaleIdx === TEXT_SCALES.length - 1}
            className="w-9 h-9 rounded-full flex items-center justify-center text-base font-bold disabled:opacity-30"
            aria-label="Increase text size"
          >
            A+
          </button>
          <button
            onClick={() => setShowTextControls(false)}
            className="w-9 h-9 rounded-full flex items-center justify-center text-sm"
            aria-label="Close text size control"
          >
            ✕
          </button>
        </div>
      ) : (
        <button
          onClick={() => setShowTextControls(true)}
          className="w-11 h-11 rounded-full bg-ink text-cream shadow-lg flex items-center justify-center font-bold"
          aria-label="Adjust text size"
        >
          A+
        </button>
      )}
    </div>
  )
}
