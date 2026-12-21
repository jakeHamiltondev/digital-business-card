import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { resolvePostLogin } from '@/lib/post-login'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const save = searchParams.get('save') ?? undefined
  const rawNext = searchParams.get('next') ?? ''
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : undefined

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const dest = await resolvePostLogin({ save, next })
      return NextResponse.redirect(new URL(dest, origin))
    }
  }

  return NextResponse.redirect(new URL('/?error=auth_failed', origin))
}
