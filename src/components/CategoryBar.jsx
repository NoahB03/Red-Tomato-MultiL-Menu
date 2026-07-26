import { useHorizontalWheelScroll } from '../hooks/useHorizontalWheelScroll'

const ALL_LABEL = { en: 'All', ms: 'Semua', zh: '全部', de: 'Alle', ko: '전체', ja: 'すべて', hi: 'सभी', ar: 'الكل' }

export default function CategoryBar({ categories, currentCategory, onChange, currentLang, categoryLabel }) {
  const scrollRef = useHorizontalWheelScroll()

  if (!categories.length) return null
  const tabs = ['All', ...categories]
  return (
    <div
      ref={scrollRef}
      className="flex gap-2 overflow-x-auto no-scrollbar touch-pan-x overscroll-x-contain bg-cream border-b border-black/10 px-4 py-2.5"
      style={{
        WebkitMaskImage: 'linear-gradient(to right, black calc(100% - 28px), transparent 100%)',
        maskImage: 'linear-gradient(to right, black calc(100% - 28px), transparent 100%)',
      }}
    >
      {tabs.map((c) => (
        <button
          key={c}
          onClick={() => onChange(c)}
          className={`flex-none whitespace-nowrap uppercase tracking-wide rounded-full border font-semibold px-3.5 py-2 ${
            c === currentCategory
              ? 'bg-forest border-forest text-white'
              : 'bg-transparent border-forest text-forest'
          }`}
          style={{ fontSize: 15.5 }}
        >
          {c === 'All' ? (ALL_LABEL[currentLang] || 'All') : (categoryLabel ? categoryLabel(c, currentLang) : c)}
        </button>
      ))}
    </div>
  )
}
