import { useState } from 'react'
import { Link } from 'react-router-dom'
import ItemForm from '../components/ItemForm'
import ConfirmModal from '../components/ConfirmModal'
import QrCode from '../components/QrCode'
import { supabase } from '../lib/supabase'
import { useMenuData } from '../hooks/useMenuData'
import { useAuth } from '../hooks/useAuth'
import { useLanguages } from '../hooks/useLanguages'
import { sectionColor } from '../data/categoryColors'
import { useHorizontalWheelScroll } from '../hooks/useHorizontalWheelScroll'
import { useTextScale, TEXT_SCALES } from '../hooks/useTextScale'
import TextSizeControl from '../components/TextSizeControl'

function PinGate({ onSubmit }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function press(k) {
    if (k === '⌫') {
      setPin((p) => p.slice(0, -1))
      return
    }
    if (pin.length >= 4) return
    const next = pin + k
    setPin(next)
    if (next.length === 4) {
      setBusy(true)
      setError('')
      try {
        await onSubmit(next)
      } catch (e) {
        setError(e.message || 'Incorrect PIN, try again')
        setTimeout(() => setPin(''), 400)
      } finally {
        setBusy(false)
      }
    }
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-5">
      <div className="w-full max-w-xs text-center">
        <h1 className="font-bold text-xl mb-1">Red Tomato Admin</h1>
        <p className="text-ink-soft text-sm mb-5">Enter the 4-digit PIN</p>
        <div className="flex gap-2.5 justify-center mb-5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={`w-3 h-3 rounded-full border-[1.5px] ${i < pin.length ? 'bg-ink border-ink' : 'border-ink-soft'}`} />
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2.5 max-w-64 mx-auto">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k, idx) => (
            <button
              key={idx}
              disabled={busy || k === ''}
              onClick={() => press(k)}
              className={`py-4 rounded-xl border border-black/10 bg-white font-semibold text-lg ${k === '' ? 'invisible' : ''}`}
            >
              {k}
            </button>
          ))}
        </div>
        <div className="text-brick-deep text-sm mt-4 min-h-5">{error}</div>
        <Link to="/" className="inline-block mt-6 text-ink-soft text-xs underline">
          ← Back to menu
        </Link>
      </div>
    </div>
  )
}

const TABS = ['Menu', 'Languages', 'QR', 'Settings']

function AdminContent({ menu, langs, onLogout }) {
  const { items, restaurantName, iconStyle, setIconStyle, orderedCategories, setCategoryOrder, categoryTranslations, translateCategory, saveCategoryTranslations, addItem, updateItem, deleteItem, reorderItems, translateItem, setRestaurantName } = menu
  const { languages, toggleActive } = langs

  const targetLanguages = languages.filter((l) => l.code !== 'en').map((l) => ({ code: l.code, native_name: l.native_name }))
  const totalLangCount = languages.length

  const [activeTab, setActiveTab] = useState('Menu')
  const [editingItem, setEditingItem] = useState(undefined)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [bulkStatus, setBulkStatus] = useState('')
  const [pubUrl, setPubUrl] = useState(window.location.origin)
  const [newPin, setNewPin] = useState('')
  const [pinStatus, setPinStatus] = useState('')
  const [pinStatusErr, setPinStatusErr] = useState(false)
  const [nameDraft, setNameDraft] = useState(restaurantName)
  const [filterCategory, setFilterCategory] = useState('All')
  const [categoryOrderExpanded, setCategoryOrderExpanded] = useState(false)
  const [categoryTranslateStatus, setCategoryTranslateStatus] = useState('')
  const filterBarRef = useHorizontalWheelScroll()

  async function handleSaveItem(fields) {
    if (editingItem?.id) {
      await updateItem(editingItem.id, fields)
    } else {
      const { translations, ...rest } = fields
      const created = await addItem({ ...rest, name: translations.en.name, description: translations.en.description })
      if (fields.allergens?.length || Object.keys(translations).length > 1) {
        await updateItem(created.id, { allergens: fields.allergens, translations })
      }
    }
    setEditingItem(undefined)
  }

  async function handleTranslateMissing() {
    const missing = items.filter((i) => Object.keys(i.translations || {}).length < totalLangCount)
    if (!missing.length) {
      setBulkStatus('Everything is already translated.')
      return
    }
    for (let idx = 0; idx < missing.length; idx++) {
      const item = missing[idx]
      setBulkStatus(`Translating ${idx + 1} of ${missing.length}: ${item.translations.en.name}…`)
      try {
        const other = await translateItem(item.translations.en.name, item.translations.en.description, targetLanguages)
        await updateItem(item.id, { translations: { ...item.translations, ...other } })
      } catch (e) {
        setBulkStatus(`Failed on "${item.translations.en.name}" — stopped. Try again.`)
        return
      }
    }
    setBulkStatus('All items translated.')
  }

  function moveItem(a, dir, filteredList) {
    const j = filteredList.indexOf(a) + dir
    if (j < 0 || j >= filteredList.length) return
    const b = filteredList[j]
    const fullIds = items.map((i) => i.id)
    const idxA = fullIds.indexOf(a.id)
    const idxB = fullIds.indexOf(b.id)
    ;[fullIds[idxA], fullIds[idxB]] = [fullIds[idxB], fullIds[idxA]]
    reorderItems(fullIds)
  }

  async function handleTranslateCategories() {
    if (!allSections.length) {
      setCategoryTranslateStatus('No categories yet.')
      return
    }
    let accumulated = { ...categoryTranslations }
    for (let idx = 0; idx < allSections.length; idx++) {
      const cat = allSections[idx]
      setCategoryTranslateStatus(`Translating ${idx + 1} of ${allSections.length}: ${cat}…`)
      try {
        const result = await translateCategory(cat, targetLanguages)
        accumulated = { ...accumulated, [cat]: { ...accumulated[cat], ...result } }
        await saveCategoryTranslations(accumulated)
      } catch (e) {
        setCategoryTranslateStatus(`Failed on "${cat}" — stopped. Try again.`)
        return
      }
    }
    setCategoryTranslateStatus('All categories translated.')
  }

  function moveCategory(cat, dir) {
    const i = allSections.indexOf(cat)
    const j = i + dir
    if (j < 0 || j >= allSections.length) return
    const newOrder = [...allSections]
    ;[newOrder[i], newOrder[j]] = [newOrder[j], newOrder[i]]
    setCategoryOrder(newOrder)
  }

  async function handleChangePin() {
    if (!/^\d{4}$/.test(newPin)) {
      setPinStatusErr(true)
      setPinStatus('PIN must be exactly 4 digits')
      return
    }
    const { data, error } = await supabase.functions.invoke('set-pin', { body: { pin: newPin } })
    if (error || data?.error) {
      setPinStatusErr(true)
      setPinStatus(data?.error || error?.message || 'Could not update PIN')
      return
    }
    setPinStatusErr(false)
    setPinStatus('PIN updated.')
    setNewPin('')
  }

  const allSections = orderedCategories
  const filteredItems = filterCategory === 'All' ? items : items.filter((i) => i.section === filterCategory)

  return (
    <div className="min-h-screen bg-cream">
      <div className="bg-forest text-cream px-5 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="" className="w-10 h-10 flex-none" />
          <div>
            <div className="font-bold">Red Tomato Admin</div>
            <div className="text-xs opacity-70">{restaurantName}</div>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to="/" className="text-xs bg-white/10 px-3 py-1.5 rounded-full">View menu</Link>
          <button onClick={onLogout} className="text-xs bg-white/10 px-3 py-1.5 rounded-full">Lock</button>
        </div>
      </div>

      <div className="flex gap-1 bg-cream-dim border-b border-black/10 px-5 sticky top-[57px] z-10 overflow-x-auto no-scrollbar">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 -mb-px ${
              activeTab === t ? 'border-brick text-brick' : 'border-transparent text-ink-soft'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="max-w-2xl mx-auto p-5">

        {activeTab === 'Menu' && (
          <>
            <section className="mb-8">
              <button
                onClick={() => setCategoryOrderExpanded((v) => !v)}
                className="flex items-center gap-2 mb-1.5"
              >
                <h2 className="font-bold text-base">Category order</h2>
                <span
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-transform ${
                    categoryOrderExpanded ? 'rotate-180' : ''
                  }`}
                  style={{ borderColor: '#26532B' }}
                >
                  <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                    <path d="M1.5 3.5L5.5 7.5L9.5 3.5" stroke="#26532B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>
              {categoryOrderExpanded && (
                <>
                  <p className="text-ink-soft text-xs mb-3">
                    Controls the order categories appear in on the guest menu and in the filter below.
                  </p>
                  <div className="space-y-1.5 max-w-sm mb-3">
                    {allSections.map((c, idx) => {
                      const catLangCount = Object.keys(categoryTranslations[c] || {}).length
                      const catTranslated = catLangCount >= targetLanguages.length
                      return (
                        <div key={c} className="flex items-center justify-between border border-black/10 rounded-lg px-3 py-2 bg-white">
                          <div className="flex items-center gap-2">
                            <span className="inline-block w-2.5 h-2.5 rounded-full flex-none" style={{ background: sectionColor(c, allSections) }} />
                            <div>
                              <div className="text-sm font-semibold">{c}</div>
                              <div className="text-[11px] text-ink-soft">{catTranslated ? 'Translated' : 'English only'}</div>
                            </div>
                          </div>
                          <div className="flex gap-0.5">
                            <button onClick={() => moveCategory(c, -1)} disabled={idx === 0} className="p-1.5 text-ink-soft disabled:opacity-30">↑</button>
                            <button onClick={() => moveCategory(c, 1)} disabled={idx === allSections.length - 1} className="p-1.5 text-ink-soft disabled:opacity-30">↓</button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  <button onClick={handleTranslateCategories} className="px-3.5 py-2.5 rounded-lg text-sm font-semibold bg-transparent text-ink-soft border border-black/10">
                    Translate categories
                  </button>
                  <div className="text-xs text-forest mt-1.5 min-h-4">{categoryTranslateStatus}</div>
                </>
              )}
            </section>

            <section className="mb-8">
              <h2 className="font-bold text-base mb-2">Filter by category</h2>
              <div ref={filterBarRef} className="flex gap-2 overflow-x-auto no-scrollbar touch-pan-x overscroll-x-contain pb-1">
                {['All', ...allSections].map((c) => (
                  <button
                    key={c}
                    onClick={() => setFilterCategory(c)}
                    className="flex-none whitespace-nowrap rounded-full border-2 px-3.5 py-2 text-[15px] font-semibold"
                    style={
                      c === filterCategory
                        ? { background: c === 'All' ? '#26532B' : sectionColor(c, allSections), borderColor: c === 'All' ? '#26532B' : sectionColor(c, allSections), color: '#fff' }
                        : { background: 'transparent', borderColor: c === 'All' ? '#26532B' : sectionColor(c, allSections), color: c === 'All' ? '#26532B' : sectionColor(c, allSections) }
                    }
                  >
                    {c}
                  </button>
                ))}
              </div>
            </section>

            <section className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-base">
                  Menu items {filterCategory === 'All' ? `(${items.length})` : `— ${filterCategory} (${filteredItems.length})`}
                </h2>
                <button onClick={() => setEditingItem(null)} className="px-4 py-2 rounded-lg text-sm font-semibold bg-brick text-white">
                  + Add item
                </button>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {filteredItems.map((item) => {
                  const langCount = Object.keys(item.translations || {}).length
                  const status = langCount >= totalLangCount ? `All ${totalLangCount} languages` : `English only — ${langCount}/${totalLangCount} translated`
                  const color = sectionColor(item.section, allSections)
                  return (
                    <div
                      key={item.id}
                      className="border border-black/10 rounded-lg p-3 bg-white"
                      style={{ borderLeft: `5px solid ${color}` }}
                    >
                      <div className="flex justify-between items-start gap-2.5">
                        <div>
                          <div className="font-semibold text-sm">{item.translations?.en?.name}</div>
                          <div className="text-xs text-ink-soft mt-0.5 flex items-center gap-1.5">
                            {item.section && (
                              <span
                                className="inline-block w-2 h-2 rounded-full flex-none"
                                style={{ background: color }}
                              />
                            )}
                            {item.section ? `${item.section} · ` : ''}RM {Number(item.price).toFixed(2)} · {status}
                          </div>
                        </div>
                        <div className="flex gap-0.5 flex-none">
                          <button onClick={() => moveItem(item, -1, filteredItems)} className="p-1.5 text-ink-soft">↑</button>
                          <button onClick={() => moveItem(item, 1, filteredItems)} className="p-1.5 text-ink-soft">↓</button>
                          <button onClick={() => setEditingItem(item)} className="p-1.5 text-ink-soft">✎</button>
                          <button onClick={() => setConfirmDeleteId(item.id)} className="p-1.5 text-ink-soft">🗑</button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
              {filteredItems.length > 6 && (
                <div className="text-center mt-6">
                  <button
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="px-5 py-2.5 rounded-full text-sm font-semibold border border-forest text-forest"
                  >
                    ↑ Back to top
                  </button>
                </div>
              )}
            </section>
          </>
        )}

        {activeTab === 'Languages' && (
          <>
            <section className="mb-8">
              <h2 className="font-bold text-base mb-1.5">Manage languages</h2>
              <p className="text-ink-soft text-xs mb-3">
                Toggle a language off to hide it from guests without deleting your translations. English can't be turned off — it's the source language everything translates from.
              </p>
              <div className="space-y-2 mb-4 max-w-md">
                {languages.map((l) => (
                  <div key={l.code} className="flex items-center justify-between border border-black/10 rounded-lg px-3 py-2 bg-white">
                    <div>
                      <span className="font-semibold text-sm">{l.native_name}</span>
                      <span className="text-ink-soft text-xs ml-2">({l.code}{l.dir === 'rtl' ? ' · RTL' : ''})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleActive(l.code, !l.active)}
                        disabled={l.code === 'en'}
                        className={`text-xs px-2.5 py-1 rounded-full font-semibold disabled:opacity-40 ${
                          l.active ? 'bg-forest text-white' : 'bg-transparent border border-black/10 text-ink-soft'
                        }`}
                      >
                        {l.active ? 'Active' : 'Hidden'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-8">
              <h2 className="font-bold text-base mb-1.5">Translation health</h2>
              <p className="text-ink-soft text-xs mb-2">If any item shows "English only", run this to fill in missing languages.</p>
              <button onClick={handleTranslateMissing} className="px-3.5 py-2.5 rounded-lg text-sm font-semibold bg-transparent text-ink-soft border border-black/10">
                Translate missing items
              </button>
              <div className="text-xs text-forest mt-1.5 min-h-4">{bulkStatus}</div>
            </section>
          </>
        )}

        {activeTab === 'QR' && (
          <section className="mb-8 max-w-sm">
            <h2 className="font-bold text-base mb-1.5">QR code for the table</h2>
            <p className="text-ink-soft text-xs mb-2">This is your live site URL.</p>
            <input
              value={pubUrl}
              readOnly
              className="w-full px-3 py-2.5 border border-black/15 rounded-md bg-white text-sm"
            />
            <QrCode url={pubUrl} />
          </section>
        )}

        {activeTab === 'Settings' && (
          <>
            <section className="mb-9">
              <h2 className="font-bold text-base mb-3">Icon style</h2>
              <p className="text-ink-soft text-xs mb-4">Choose how dietary/allergen icons look across the whole menu.</p>
              <div className="flex gap-8 flex-wrap">
                {['outline', 'solid', 'letters'].map((style) => (
                  <button
                    key={style}
                    onClick={() => setIconStyle(style)}
                    className="flex flex-col items-center gap-2"
                    style={{ opacity: iconStyle === style ? 1 : 0.45, transition: 'opacity 0.15s' }}
                  >
                    <img src={`/icons/${style}/vegan.svg`} alt="" style={{ width: 84, height: 84 }} />
                    <span className={`text-sm capitalize ${iconStyle === style ? 'font-bold text-ink' : 'font-medium text-ink-soft'}`}>
                      {style}
                    </span>
                    <span style={{ width: 36, height: 3, borderRadius: 2, background: iconStyle === style ? '#26532B' : 'transparent' }} />
                  </button>
                ))}
              </div>
            </section>

            <section className="mb-8">
              <h2 className="font-bold text-base mb-2">Restaurant name</h2>
              <div className="flex gap-2 max-w-sm">
                <input
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="flex-1 px-3 py-2.5 border border-black/15 rounded-md bg-white text-sm"
                />
                <button
                  onClick={() => setRestaurantName(nameDraft)}
                  className="px-3.5 py-2.5 rounded-md text-sm font-semibold bg-transparent text-ink-soft border border-black/15"
                >
                  Save
                </button>
              </div>
            </section>

            <section className="mb-4 max-w-sm">
              <h2 className="font-bold text-base mb-1.5">Change PIN</h2>
              <div className="flex gap-2">
                <input
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  maxLength={4}
                  placeholder="New 4-digit PIN"
                  className="flex-1 px-3 py-2.5 border border-black/15 rounded-md bg-white text-sm"
                />
                <button onClick={handleChangePin} className="px-3.5 py-2.5 rounded-md text-sm font-semibold bg-transparent text-ink-soft border border-black/15">
                  Save PIN
                </button>
              </div>
              <div className={`text-xs mt-1.5 min-h-4 ${pinStatusErr ? 'text-brick-deep' : 'text-forest'}`}>{pinStatus}</div>
            </section>
          </>
        )}
      </div>

      {editingItem !== undefined && (
        <ItemForm
          item={editingItem}
          onSave={handleSaveItem}
          onCancel={() => setEditingItem(undefined)}
          translateItem={translateItem}
          targetLanguages={targetLanguages}
          existingSections={allSections}
          iconStyle={iconStyle}
        />
      )}

      <ConfirmModal
        open={!!confirmDeleteId}
        message="Delete this item? This can't be undone."
        onConfirm={async () => {
          await deleteItem(confirmDeleteId)
          setConfirmDeleteId(null)
        }}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </div>
  )
}

export default function AdminPage() {
  const menu = useMenuData()
  const langs = useLanguages()
  const { isAdmin, loginWithPin, logout } = useAuth()
  const [scaleIdx, setScaleIdx] = useTextScale('rt_admin_text_scale_idx')

  return (
    <div style={{ zoom: TEXT_SCALES[scaleIdx] }}>
      {isAdmin ? (
        <AdminContent menu={menu} langs={langs} onLogout={logout} />
      ) : (
        <PinGate onSubmit={loginWithPin} />
      )}
      <TextSizeControl scaleIdx={scaleIdx} setScaleIdx={setScaleIdx} />
    </div>
  )
}
