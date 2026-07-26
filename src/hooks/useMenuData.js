import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function useMenuData() {
  const [items, setItems] = useState([])
  const [restaurantName, setRestaurantName] = useState('Red Tomato')
  const [iconStyle, setIconStyleState] = useState('letters')
  const [categoryOrder, setCategoryOrderState] = useState([])
  const [categoryTranslations, setCategoryTranslationsState] = useState({})
  const [loading, setLoading] = useState(true)

  const refetch = useCallback(async () => {
    const [{ data: itemRows, error: itemErr }, { data: settingsRow, error: settingsErr }] = await Promise.all([
      supabase.from('menu_items').select('*').order('sort_order', { ascending: true }),
      supabase.from('restaurant_settings').select('*').eq('id', 1).single(),
    ])
    if (itemErr) console.error('Failed to load menu items:', itemErr)
    if (settingsErr) console.error('Failed to load settings:', settingsErr)
    setItems(itemRows || [])
    if (settingsRow) {
      setRestaurantName(settingsRow.restaurant_name)
      setCategoryOrderState(settingsRow.category_order || [])
      setIconStyleState(settingsRow.icon_style || 'letters')
      setCategoryTranslationsState(settingsRow.category_translations || {})
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    refetch()
  }, [refetch])

  // The categories that actually exist right now (from items), ordered by
  // the saved category_order first, then any new/unlisted ones appended
  // in the order they first appear.
  const orderedCategories = (() => {
    const present = []
    items.forEach((i) => {
      if (i.section && !present.includes(i.section)) present.push(i.section)
    })
    const known = categoryOrder.filter((c) => present.includes(c))
    const unknown = present.filter((c) => !categoryOrder.includes(c))
    return [...known, ...unknown]
  })()

  async function addItem({ section, name, description, price }) {
    const maxSort = items.reduce((m, i) => Math.max(m, i.sort_order || 0), 0)
    const { data, error } = await supabase
      .from('menu_items')
      .insert({
        section,
        price,
        sort_order: maxSort + 1,
        allergens: [],
        translations: { en: { name, description } },
      })
      .select()
      .single()
    if (error) throw error
    await refetch()
    return data
  }

  async function updateItem(id, patch) {
    const { error } = await supabase.from('menu_items').update(patch).eq('id', id)
    if (error) throw error
    await refetch()
  }

  async function deleteItem(id) {
    const { error } = await supabase.from('menu_items').delete().eq('id', id)
    if (error) throw error
    await refetch()
  }

  async function reorderItems(orderedIds) {
    // Persist new sort_order values based on array position
    const updates = orderedIds.map((id, idx) =>
      supabase.from('menu_items').update({ sort_order: idx }).eq('id', id)
    )
    await Promise.all(updates)
    await refetch()
  }

  async function translateItem(name, description, targetLanguages) {
    const { data, error } = await supabase.functions.invoke('translate-item', {
      body: { name, description, targetLanguages },
    })
    if (error || data?.error) {
      throw new Error(data?.error || error?.message || 'Translation failed')
    }
    return data // { ms: {name, description}, zh: {...}, ... } — keyed by whichever codes were sent
  }

  async function setRestaurantNameRemote(name) {
    const { error } = await supabase
      .from('restaurant_settings')
      .update({ restaurant_name: name })
      .eq('id', 1)
    if (error) throw error
    setRestaurantName(name)
  }

  async function setCategoryOrder(newOrder) {
    const { error } = await supabase
      .from('restaurant_settings')
      .update({ category_order: newOrder })
      .eq('id', 1)
    if (error) throw error
    setCategoryOrderState(newOrder)
  }

  async function setIconStyle(style) {
    const { error } = await supabase
      .from('restaurant_settings')
      .update({ icon_style: style })
      .eq('id', 1)
    if (error) throw error
    setIconStyleState(style)
  }

  async function translateCategory(name, targetLanguages) {
    const { data, error } = await supabase.functions.invoke('translate-category', {
      body: { name, targetLanguages },
    })
    if (error || data?.error) {
      throw new Error(data?.error || error?.message || 'Category translation failed')
    }
    return data // { ms: "...", zh: "...", ... }
  }

  async function saveCategoryTranslations(fullMap) {
    const { error } = await supabase
      .from('restaurant_settings')
      .update({ category_translations: fullMap })
      .eq('id', 1)
    if (error) throw error
    setCategoryTranslationsState(fullMap)
  }

  async function bulkImport(rows) {
    // rows: [{section, name, description}]
    const payload = rows.map((r, idx) => ({
      section: r.section,
      price: 0,
      sort_order: idx,
      allergens: [],
      translations: { en: { name: r.name, description: r.description } },
    }))
    await supabase.from('menu_items').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    const { error } = await supabase.from('menu_items').insert(payload)
    if (error) throw error
    await refetch()
  }

  function categoryLabel(section, lang) {
    if (!section) return section
    return categoryTranslations[section]?.[lang] || section
  }

  return {
    items,
    restaurantName,
    iconStyle,
    setIconStyle,
    orderedCategories,
    setCategoryOrder,
    categoryTranslations,
    translateCategory,
    saveCategoryTranslations,
    categoryLabel,
    loading,
    refetch,
    addItem,
    updateItem,
    deleteItem,
    reorderItems,
    translateItem,
    setRestaurantName: setRestaurantNameRemote,
    bulkImport,
  }
}
