'use client'

import { useState, useEffect } from 'react'

export default function SchoolBlockBanner() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const hash = window.location.hash
    if (hash.includes('error=access_denied') || hash.includes('AADSTS65004')) {
      setShow(true)
      history.replaceState(null, '', window.location.pathname + window.location.search)
    }
  }, [])

  if (!show) return null

  return (
    <p className="rounded-lg bg-amber-50 px-4 py-2.5 text-sm text-amber-700 dark:bg-amber-950 dark:text-amber-300">
      Your school may require approval for Microsoft sign-in. Try another option below.
    </p>
  )
}
