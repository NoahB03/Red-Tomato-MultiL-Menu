import { ALLERGENS, allergenLabel, allergenIconSrc } from '../data/allergens'

export default function AllergenKey({ currentLang, iconStyle = 'letters' }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 bg-cream-dim border-b border-black/10 px-5 py-3">
      {ALLERGENS.map((a) => (
        <div key={a.code} className="flex items-center gap-1.5 text-ink-soft" style={{ fontSize: 11.5, minWidth: 0 }}>
          <img src={allergenIconSrc(a.code, iconStyle)} alt="" style={{ width: 19, height: 19, flex: 'none' }} />
          <span style={{ whiteSpace: 'nowrap' }}>{allergenLabel(a.code, currentLang)}</span>
        </div>
      ))}
    </div>
  )
}
