'use server'

import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { resolvePostLogin } from '@/lib/post-login'

async function getOrigin(): Promise<string> {
  const h = await headers()
  const host = h.get('host') ?? 'localhost:3000'
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https')
  return `${proto}://${host}`
}

function safeNext(value: FormDataEntryValue | null): string {
  if (typeof value !== 'string') return ''
  return value.startsWith('/') && !value.startsWith('//') ? value : ''
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut({ scope: 'global' })
  redirect('/')
}

export async function signInWithGoogle(formData: FormData) {
  const next = safeNext(formData.get('next'))
  const origin = await getOrigin()
  const callbackUrl = next
    ? `${origin}/auth/callback?next=${encodeURIComponent(next)}`
    : `${origin}/auth/callback`

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: callbackUrl,
      queryParams: { prompt: 'select_account' },
    },
  })
  if (error) redirect('/?error=auth_failed')
  if (data.url) redirect(data.url)
}

export async function signInWithMicrosoft(formData: FormData) {
  const next = safeNext(formData.get('next'))
  const origin = await getOrigin()
  const callbackUrl = next
    ? `${origin}/auth/callback?next=${encodeURIComponent(next)}`
    : `${origin}/auth/callback`

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'azure',
    options: {
      redirectTo: callbackUrl,
      scopes: 'email profile',
      queryParams: { prompt: 'select_account' },
    },
  })
  if (error) redirect('/?error=auth_failed')
  if (data.url) redirect(data.url)
}

export async function getOtpPostLoginDest(params: {
  save?: string
  next?: string
}): Promise<string> {
  return resolvePostLogin(params)
}
