import Link from 'next/link'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import LinkfolLogo from '@/components/LinkfolLogo'
import AvatarDropdown from '@/components/AvatarDropdown'
import NavLinks from '@/components/NavLinks'
import { getThemeCardColors } from '@/lib/themes'
import { generateCardColors } from '@/lib/color-utils'
import { isPro } from '@/lib/subscription'
import type { Profile } from '@/lib/types'

function getInitials(name: string | null | undefined): string {
  if (!name?.trim()) return ''
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0][0].toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export default async function Navbar() {
  const headersList = await headers()
  const pathname = headersList.get('x-pathname')
  if (pathname === '/onboarding' || pathname === '/dashboard/qr' || pathname === '/dashboard/scan') return null

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, theme, brand_color_primary, brand_color_accent, email, plan, subscription_end_date')
    .eq('id', user.id)
    .maybeSingle()

  const fullName = profile?.full_name ?? (user.user_metadata?.full_name as string | undefined) ?? null
  const initials = getInitials(fullName) || (user.email?.[0] ?? 'U').toUpperCase()
  const email = user.email ?? ''
  const userIsPro = profile ? isPro(profile as unknown as Profile) : false
  const hasBrandColors = userIsPro && !!profile?.brand_color_primary
  const gradient = hasBrandColors
    ? generateCardColors(profile!.brand_color_primary!, profile?.brand_color_accent ?? null).buttonBg
    : getThemeCardColors(profile?.theme ?? 'midnight').avatarGradient

  return (
    <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/dashboard" aria-label="Linkfol home">
          <LinkfolLogo size="sm" />
        </Link>

        <NavLinks />

        <AvatarDropdown initial={initials} email={email} gradient={gradient} />
      </div>
    </header>
  )
}
