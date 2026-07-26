import { useEffect, useState } from 'react'
import Header from '../components/Header'
import LanguageBar from '../components/LanguageBar'
import CategoryBar from '../components/CategoryBar'
import AllergenKey from '../components/AllergenKey'
import MenuList from '../components/MenuList'
import TextSizeControl from '../components/TextSizeControl'
import { useMenuData } from '../hooks/useMenuData'
import { useLanguages } from '../hooks/useLanguages'
import { useTextScale, TEXT_SCALES } from '../hooks/useTextScale'

export default function GuestMenuPage() {
  const menu = useMenuData()
  const { activeLanguages, loading: langsLoading } = useLanguages()

  const [currentLang, setCurrentLang] = useState('en')
  const [currentCategory, setCurrentCategory] = useState('All')
  const [scaleIdx, setScaleIdx] = useTextScale('rt_guest_text_scale_idx')

  // If the currently selected language gets deactivated, fall back to English
  useEffect(() => {
    if (!langsLoading && activeLanguages.length && !activeLanguages.find((l) => l.code === currentLang)) {
      setCurrentLang('en')
    }
  }, [activeLanguages, langsLoading, currentLang])

  const langMeta = activeLanguages.find((l) => l.code === currentLang)

  return (
    <div style={{ zoom: TEXT_SCALES[scaleIdx] }}>
      <div className="max-w-xl mx-auto min-h-screen bg-cream relative">
        <Header />
        <LanguageBar languages={activeLanguages} currentLang={currentLang} onChange={setCurrentLang} />
        <CategoryBar
          categories={menu.orderedCategories}
          currentCategory={currentCategory}
          onChange={setCurrentCategory}
          currentLang={currentLang}
          categoryLabel={menu.categoryLabel}
        />
        <AllergenKey currentLang={currentLang} iconStyle={menu.iconStyle} />

        {menu.loading ? (
          <div className="text-center py-16 text-ink-soft text-sm">Loading menu…</div>
        ) : (
          <MenuList
            items={menu.items}
            currentLang={currentLang}
            currentCategory={currentCategory}
            langMeta={langMeta}
            orderedCategories={menu.orderedCategories}
            iconStyle={menu.iconStyle}
            categoryLabel={menu.categoryLabel}
          />
        )}

        {!menu.loading && menu.items.length > 0 && (
          <div className="text-center pb-8">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="px-5 py-2.5 rounded-full text-sm font-semibold border border-forest text-forest"
            >
              ↑ Back to top
            </button>
          </div>
        )}

        <div className="h-6" />
      </div>

      <TextSizeControl scaleIdx={scaleIdx} setScaleIdx={setScaleIdx} />
    </div>
  )
}
