import { ALLERGENS, allergenLabel } from '../data/allergens'

export default function AllergenKey({ currentLang }) {
  return (
    <div className="grid grid-cols-3 gap-x-2.5 gap-y-2 bg-cream-dim border-b border-black/10 px-5 py-3">
      {ALLERGENS.map((a) => (
        <div key={a.code} className="flex items-center gap-1.5 text-ink-soft" style={{ fontSize: 11.5 }}>
          <span
            className={`inline-flex items-center justify-center rounded-full font-extrabold ${a.color}`}
            style={{ minWidth: 19, height: 19, padding: '0 3px', fontSize: 9.5 }}
          >
            {a.badge}
          </span>
          {allergenLabel(a.code, currentLang)}
        </div>
      ))}
    </div>
  )
}
