import { useEffect, useState } from 'react'
import { ALLERGENS, allergenLabel, allergenIconSrc } from '../data/allergens'

export default function ItemForm({ item, onSave, onCancel, translateItem, existingSections = [], targetLanguages = [], iconStyle = 'letters' }) {
  const [section, setSection] = useState(item?.section || '')
  const [addingNewSection, setAddingNewSection] = useState(item?.section ? !existingSections.includes(item.section) : false)
  const [name, setName] = useState(item?.translations?.en?.name || '')
  const [description, setDescription] = useState(item?.translations?.en?.description || '')
  const [price, setPrice] = useState(item?.price ?? '')
  const [allergens, setAllergens] = useState(item?.allergens || [])
  const [status, setStatus] = useState('')
  const [statusErr, setStatusErr] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setSection(item?.section || '')
    setAddingNewSection(item?.section ? !existingSections.includes(item.section) : false)
    setName(item?.translations?.en?.name || '')
    setDescription(item?.translations?.en?.description || '')
    setPrice(item?.price ?? '')
    setAllergens(item?.allergens || [])
    setStatus('')
  }, [item])

  function toggleAllergen(code) {
    setAllergens((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]))
  }

  async function handleSave() {
    const priceNum = parseFloat(price)
    if (!name.trim() || !description.trim() || isNaN(priceNum)) {
      setStatusErr(true)
      setStatus('Please fill in name, description, and price.')
      return
    }

    const nameChanged = name.trim() !== (item?.translations?.en?.name || '')
    const descChanged = description.trim() !== (item?.translations?.en?.description || '')
    const needsTranslate = !item || nameChanged || descChanged

    let translations = { en: { name: name.trim(), description: description.trim() } }

    setBusy(true)
    setStatusErr(false)

    if (needsTranslate) {
      setStatus(`Translating into ${targetLanguages.length} language${targetLanguages.length === 1 ? '' : 's'}…`)
      try {
        const other = await translateItem(name.trim(), description.trim(), targetLanguages)
        translations = { ...translations, ...other }
        setStatus('Translated.')
      } catch (e) {
        setStatusErr(true)
        setStatus('Saved in English — translation failed. You can retry from "Translate missing items".')
      }
    } else if (item?.translations) {
      // keep existing translations, just refresh name (unchanged) in each
      translations = { ...item.translations, en: translations.en }
    }

    try {
      await onSave({ section: section.trim(), price: priceNum, allergens, translations })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-[rgba(35,33,29,0.55)] flex items-center justify-center z-50 p-4">
      <div className="bg-cream w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-2xl shadow-2xl p-5 pb-8 relative" style={{ overscrollBehavior: 'contain' }}>
        <button onClick={onCancel} className="absolute top-4 right-4 text-ink-soft text-xl">✕</button>
        <h2 className="font-bold text-lg mb-1">{item ? 'Edit item' : 'Add item'}</h2>
        <p className="text-ink-soft text-xs mb-4">Written in English — this gets translated automatically.</p>

        <label className="block text-xs font-semibold text-ink-soft mb-1">Section</label>
        {!addingNewSection ? (
          <select
            value={section}
            onChange={(e) => {
              if (e.target.value === '__new__') {
                setAddingNewSection(true)
                setSection('')
              } else {
                setSection(e.target.value)
              }
            }}
            className="w-full mb-3.5 px-3 py-2.5 border border-black/10 rounded-lg bg-white text-sm"
          >
            <option value="">No section</option>
            {existingSections.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
            <option value="__new__">+ Add new section…</option>
          </select>
        ) : (
          <div className="flex gap-2 mb-3.5">
            <input
              value={section}
              onChange={(e) => setSection(e.target.value)}
              autoFocus
              className="flex-1 px-3 py-2.5 border border-black/10 rounded-lg bg-white text-sm"
              placeholder="New section name"
            />
            <button
              type="button"
              onClick={() => { setAddingNewSection(false); setSection('') }}
              className="px-3 py-2.5 rounded-lg text-sm font-semibold bg-transparent text-ink-soft border border-black/10"
            >
              Cancel
            </button>
          </div>
        )}

        <label className="block text-xs font-semibold text-ink-soft mb-1">Item name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full mb-3.5 px-3 py-2.5 border border-black/10 rounded-lg bg-white text-sm"
          placeholder="e.g. Grilled Barramundi"
        />

        <label className="block text-xs font-semibold text-ink-soft mb-1">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full mb-3.5 px-3 py-2.5 border border-black/10 rounded-lg bg-white text-sm min-h-14"
          placeholder="e.g. Pan-seared local barramundi, lemon butter, seasonal greens"
        />

        <label className="block text-xs font-semibold text-ink-soft mb-1">Price (RM)</label>
        <input
          type="number"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-full mb-3.5 px-3 py-2.5 border border-black/10 rounded-lg bg-white text-sm"
          placeholder="0.00"
        />

        <label className="block text-xs font-semibold text-ink-soft mb-1">Dietary / allergen tags</label>
        <div className="flex flex-wrap gap-2 mb-4">
          {ALLERGENS.map((a) => (
            <button
              key={a.code}
              type="button"
              onClick={() => toggleAllergen(a.code)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm ${
                allergens.includes(a.code)
                  ? 'bg-forest border-forest text-white'
                  : 'bg-white border-black/10 text-ink-soft'
              }`}
            >
              <img src={allergenIconSrc(a.code, iconStyle)} alt="" style={{ width: 18, height: 18, flex: 'none' }} />
              {allergenLabel(a.code, 'en')}
            </button>
          ))}
        </div>

        <div className={`text-xs mb-2 min-h-4 ${statusErr ? 'text-brick-deep' : 'text-forest'}`}>{status}</div>

        <div className="flex gap-2.5 flex-wrap justify-end">
          <button
            disabled={busy}
            onClick={handleSave}
            className="px-4.5 py-2.5 rounded-lg text-sm font-semibold bg-brick text-white disabled:opacity-50"
          >
            Save &amp; translate
          </button>
          <button onClick={onCancel} className="px-4.5 py-2.5 rounded-lg text-sm font-semibold bg-transparent text-ink-soft border border-black/10">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
