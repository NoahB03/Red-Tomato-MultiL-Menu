import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function useLanguages() {
  const [languages, setLanguages] = useState([])
  const [loading, setLoading] = useState(true)

  const refetch = useCallback(async () => {
    const { data, error } = await supabase.from('languages').select('*').order('sort_order', { ascending: true })
    if (error) console.error('Failed to load languages:', error)
    setLanguages(data || [])
    setLoading(false)
  }, [])

  useEffect(() => {
    refetch()
  }, [refetch])

  // Guests only ever see active languages
  const activeLanguages = languages.filter((l) => l.active)

  async function addLanguage({ code, native_name, dir, font_style }) {
    const maxSort = languages.reduce((m, l) => Math.max(m, l.sort_order || 0), 0)
    const { error } = await supabase.from('languages').insert({
      code: code.trim().toLowerCase(),
      native_name: native_name.trim(),
      dir,
      font_style,
      active: true,
      sort_order: maxSort + 1,
    })
    if (error) throw error
    await refetch()
  }

  async function toggleActive(code, active) {
    if (code === 'en') return // English can't be deactivated — it's the source language
    const { error } = await supabase.from('languages').update({ active }).eq('code', code)
    if (error) throw error
    await refetch()
  }

  async function deleteLanguage(code) {
    if (code === 'en') return
    const { error } = await supabase.from('languages').delete().eq('code', code)
    if (error) throw error
    await refetch()
  }

  return { languages, activeLanguages, loading, addLanguage, toggleActive, deleteLanguage, refetch }
}
