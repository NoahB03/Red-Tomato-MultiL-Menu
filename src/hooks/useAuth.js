import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function useAuth() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  async function loginWithPin(pin) {
    const { data, error } = await supabase.functions.invoke('verify-pin', { body: { pin } })
    if (error || data?.error) {
      throw new Error(data?.error || error?.message || 'Incorrect PIN')
    }
    const { error: sessionErr } = await supabase.auth.setSession({
      access_token: data.access_token,
      refresh_token: data.refresh_token,
    })
    if (sessionErr) throw sessionErr
  }

  async function logout() {
    await supabase.auth.signOut()
  }

  return { session, isAdmin: !!session, loading, loginWithPin, logout }
}
