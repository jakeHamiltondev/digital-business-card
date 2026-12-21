'use client'

import { useRef, useState } from 'react'
import AvatarCropper from './AvatarCropper'
import { getThemeCardColors } from '@/lib/themes'

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 2 * 1024 * 1024

function AvatarPreview({ name, avatarUrl, theme }: { name: string | null; avatarUrl: string | null; theme?: string | null }) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name ?? 'Profile photo'}
        className="h-20 w-20 rounded-full object-cover object-center"
      />
    )
  }
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean)
  const initials = parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : parts[0]?.[0]?.toUpperCase() ?? '?'
  const gradient = getThemeCardColors(theme ?? 'midnight').avatarGradient
  return (
    <div
      className="flex h-20 w-20 items-center justify-center rounded-full text-2xl font-semibold text-white"
      style={{ background: gradient }}
    >
      {initials}
    </div>
  )
}

export default function AvatarUpload({
  userId,
  avatarUrl: initialAvatarUrl,
  fullName,
  theme,
  onAvatarChange,
}: {
  userId: string
  avatarUrl: string | null
  fullName: string | null
  theme?: string | null
  onAvatarChange?: (url: string) => void
}) {
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl)
  const [cropSrc, setCropSrc] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setError(null)

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Only JPG, PNG, and WebP images are allowed.')
      return
    }
    if (file.size > MAX_SIZE) {
      setError('Image must be 2 MB or smaller.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => setCropSrc(reader.result as string)
    reader.readAsDataURL(file)
  }

  return (
    <>
      <div className="flex items-center gap-5">
        <div className="shrink-0">
          <AvatarPreview name={fullName} avatarUrl={avatarUrl} theme={theme} />
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Change photo
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />
          <p className="text-xs text-zinc-400">JPG, PNG or WebP · max 2 MB</p>
          {error && (
            <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
          )}
        </div>
      </div>

      {cropSrc && (
        <AvatarCropper
          imageSrc={cropSrc}
          userId={userId}
          onClose={() => setCropSrc(null)}
          onSuccess={(url) => {
            setAvatarUrl(url)
            setCropSrc(null)
            onAvatarChange?.(url)
          }}
        />
      )}
    </>
  )
}
