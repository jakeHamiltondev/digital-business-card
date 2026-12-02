'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const SHOW_ON: string[] = ['/privacy', '/terms', '/pricing', '/cards']

function shouldShow(pathname: string): boolean {
  if (SHOW_ON.includes(pathname)) return true
  if (pathname.startsWith('/dashboard')) return true
  return false
}

// Mirrors BottomNav visibility: fixed h-16 bar appears on mobile on these paths
function bottomNavActive(pathname: string): boolean {
  if (pathname === '/dashboard/qr' || pathname === '/dashboard/scan') return false
  return pathname.startsWith('/dashboard') || pathname === '/cards'
}

export default function SiteFooter() {
  const pathname = usePathname()

  if (!shouldShow(pathname)) return null

  const extraPad = bottomNavActive(pathname)

  return (
    <footer className={`border-t border-zinc-200 text-center dark:border-zinc-800 ${extraPad ? 'pt-6 pb-20 md:py-6' : 'py-6'}`}>
      <p className="text-sm text-zinc-400 dark:text-zinc-600">© 2026 Linkfol</p>
      <div className="mt-2 flex justify-center gap-4 text-sm">
        <Link href="/privacy" className="text-zinc-400 transition-colors hover:text-zinc-600 dark:text-zinc-600 dark:hover:text-zinc-400">
          Privacy Policy
        </Link>
        <Link href="/terms" className="text-zinc-400 transition-colors hover:text-zinc-600 dark:text-zinc-600 dark:hover:text-zinc-400">
          Terms of Service
        </Link>
      </div>
    </footer>
  )
}
