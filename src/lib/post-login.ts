import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'

export async function resolvePostLogin({
  save,
  next,
}: {
  save?: string
  next?: string
}): Promise<string> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return '/?error=auth_failed'

  if (save) {
    const { data: profileToSave } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', save)
      .maybeSingle()

    if (profileToSave && profileToSave.id !== user.id) {
      await supabase
        .from('saved_cards')
        .insert({ user_id: user.id, saved_profile_id: profileToSave.id })
    }

    return '/cards'
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('username, full_name, referred_by')
    .eq('id', user.id)
    .maybeSingle()

  if (profile?.full_name) {
    return next ?? '/dashboard'
  }

  const cookieStore = await cookies()
  const refCookie = cookieStore.get('lf_ref')?.value
  if (refCookie && !profile?.referred_by) {
    await supabase.from('profiles').update({ referred_by: refCookie }).eq('id', user.id)
  }

  return '/onboarding'
}
