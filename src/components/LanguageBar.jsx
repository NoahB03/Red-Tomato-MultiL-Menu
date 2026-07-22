import { useHorizontalWheelScroll } from '../hooks/useHorizontalWheelScroll'

export default function LanguageBar({ languages, currentLang, onChange }) {
  const scrollRef = useHorizontalWheelScroll()

  if (!languages.length) return null

  return (
    <div
      ref={scrollRef}
      className="flex gap-2 overflow-x-auto no-scrollbar touch-pan-x overscroll-x-contain bg-cream-dim border-b border-black/10 px-4 py-3.5"
      style={{
        WebkitMaskImage: 'linear-gradient(to right, black calc(100% - 28px), transparent 100%)',
        maskImage: 'linear-gradient(to right, black calc(100% - 28px), transparent 100%)',
      }}
    >
      {languages.map((l) => (
        <button
          key={l.code}
          onClick={() => onChange(l.code)}
          className={`flex-none whitespace-nowrap rounded-full border px-3.5 py-2 font-semibold ${
            l.code === currentLang
              ? 'bg-brick border-brick text-white'
              : 'bg-transparent border-brick text-brick'
          }`}
          style={{ fontSize: 12 }}
        >
          {l.native_name}
        </button>
      ))}
    </div>
  )
}
