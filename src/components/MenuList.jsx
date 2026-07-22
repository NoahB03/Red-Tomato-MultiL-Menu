import { ALLERGENS, allergenLabel } from '../data/allergens'
import { FONT_CLASS_MAP } from '../data/languageStyles'

export default function MenuList({ items, currentLang, currentCategory, langMeta, orderedCategories = [] }) {
  const dir = langMeta?.dir || 'ltr'
  const cls = FONT_CLASS_MAP[langMeta?.font_style] || ''

  let filtered = currentCategory === 'All' ? items : items.filter((i) => i.section === currentCategory)

  if (currentCategory === 'All' && orderedCategories.length) {
    const rank = (section) => {
      const idx = orderedCategories.indexOf(section)
      return idx === -1 ? orderedCategories.length : idx
    }
    filtered = [...filtered].sort((a, b) => {
      const r = rank(a.section) - rank(b.section)
      if (r !== 0) return r
      return (a.sort_order || 0) - (b.sort_order || 0)
    })
  }

  if (!filtered.length) {
    return (
      <div className="text-center py-16 px-5 text-ink-soft" style={{ fontSize: 14 }}>
        No items yet. Open Admin to add your first dish.
      </div>
    )
  }

  let lastSection = null

  return (
    <div className={`px-5 pb-10 pt-1.5 ${cls}`} dir={dir}>
      {filtered.map((item) => {
        const t = item.translations?.[currentLang] || item.translations?.en || { name: '', description: '' }
        const showHeader = currentCategory === 'All' && item.section && item.section !== lastSection
        if (currentCategory === 'All') lastSection = item.section || null

        return (
          <div key={item.id}>
            {showHeader && (
              <div
                className="font-bold uppercase bg-forest text-cream tracking-wide"
                style={{ fontSize: 12.5, margin: '28px -20px 12px', padding: '9px 20px' }}
              >
                {item.section}
              </div>
            )}
            <div className="border-b border-black/10" style={{ padding: '20px 0' }}>
              <div className="flex justify-between items-baseline gap-3">
                <div className="font-bold" style={{ fontSize: 16.5 }}>{t.name}</div>
                <div className="font-semibold text-brick whitespace-nowrap" style={{ fontSize: 14 }}>
                  RM {Number(item.price).toFixed(2)}
                </div>
              </div>
              <div className="text-ink-soft leading-relaxed" style={{ fontSize: 13.5, marginTop: 8 }}>
                {t.description}
              </div>
              {item.allergens?.length > 0 && (
                <div className="flex flex-wrap gap-1.5" style={{ marginTop: 8 }}>
                  {item.allergens.map((code) => {
                    const a = ALLERGENS.find((x) => x.code === code)
                    if (!a) return null
                    const label = allergenLabel(code, currentLang)
                    return (
                      <span
                        key={code}
                        title={label}
                        className="inline-flex items-center bg-cream-dim border border-black/10 rounded-full text-ink"
                        style={{ fontSize: 11, padding: '3px 9px 3px 3px' }}
                      >
                        <span
                          className={`inline-flex items-center justify-center rounded-full font-extrabold ${a.color}`}
                          style={{ minWidth: 19, height: 19, padding: '0 3px', fontSize: 9.5, marginRight: 5 }}
                        >
                          {a.badge}
                        </span>
                        {label}
                      </span>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
