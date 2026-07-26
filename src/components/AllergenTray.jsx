import { useState } from 'react'
import { ALLERGENS, allergenLabel, allergenIconSrc } from '../data/allergens'

export default function AllergenTray({ codes, currentLang, iconStyle }) {
  const [expanded, setExpanded] = useState(false)

  const valid = (codes || []).filter((code) => ALLERGENS.find((a) => a.code === code))
  if (!valid.length) return null

  if (valid.length <= 2) {
    return (
      <div className="flex flex-wrap gap-1.5" style={{ marginTop: 8 }}>
        {valid.map((code) => {
          const label = allergenLabel(code, currentLang)
          return (
            <span
              key={code}
              title={label}
              className="inline-flex items-center bg-cream-dim border border-black/10 rounded-full text-ink"
              style={{ fontSize: 11, padding: '3px 9px 3px 3px' }}
            >
              <img src={allergenIconSrc(code, iconStyle)} alt="" style={{ width: 19, height: 19, marginRight: 5, flex: 'none' }} />
              {label}
            </span>
          )
        })}
      </div>
    )
  }

  return (
    <div
      onClick={() => setExpanded((e) => !e)}
      role="button"
      aria-label="Tap to show or hide dietary and allergen details"
      style={{ marginTop: 8, cursor: 'pointer', display: 'inline-block' }}
    >
      {!expanded ? (
        <div className="inline-flex items-center bg-cream-dim border border-black/10 rounded-full" style={{ padding: '4px 5px', gap: 3 }}>
          {valid.map((code) => (
            <img key={code} src={allergenIconSrc(code, iconStyle)} alt={allergenLabel(code, currentLang)} style={{ width: 20, height: 20, flex: 'none' }} />
          ))}
        </div>
      ) : (
        <div
          className="inline-flex flex-wrap items-center bg-cream-dim border border-black/10 divide-x divide-black/10 text-ink"
          style={{ borderRadius: 999, overflow: 'hidden' }}
        >
          {valid.map((code) => {
            const label = allergenLabel(code, currentLang)
            return (
              <span key={code} title={label} className="inline-flex items-center gap-1.5" style={{ fontSize: 11, padding: '4px 10px' }}>
                <img src={allergenIconSrc(code, iconStyle)} alt="" style={{ width: 19, height: 19, flex: 'none' }} />
                {label}
              </span>
            )
          })}
        </div>
      )}
    </div>
  )
}
