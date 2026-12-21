'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Briefcase, GraduationCap, Users } from 'lucide-react'
import LinkfolLogo from '@/components/LinkfolLogo'
import AvatarUpload from '@/components/AvatarUpload'
import { themes, getThemeCardColors } from '@/lib/themes'
import BusinessCard from '@/components/BusinessCard'
import type { Profile } from '@/lib/types'
import { PERSONA_CONFIG, FIELD_DEFS } from '@/lib/persona-config'
import type { OnboardingFieldConfig } from '@/lib/persona-config'
import type { Persona } from '@/lib/types'
import { checkUsername, saveOnboardingProfile } from './actions'

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatPhoneDisplay(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 10)
  if (digits.length === 0) return ''
  if (digits.length <= 3) return `(${digits}`
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
}

function nameToSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 30)
}

function isAutoGenUsername(u: string): boolean {
  return /^user-[a-f0-9]{8}$/.test(u)
}

type UsernameStatus = 'idle' | 'checking' | 'available' | 'taken' | 'invalid'

// ── Persona option card ───────────────────────────────────────────────────────

const PERSONA_ICONS: Record<Persona, React.FC<{ className?: string }>> = {
  professional: ({ className }) => <Briefcase className={className} />,
  student: ({ className }) => <GraduationCap className={className} />,
  recruiter: ({ className }) => <Users className={className} />,
}

const PERSONAS: Persona[] = ['professional', 'student', 'recruiter']

// ── Shared styles ─────────────────────────────────────────────────────────────

const inputClass =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500'

const labelClass = 'block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1'

// ── Main component ────────────────────────────────────────────────────────────

export default function OnboardingClient({
  userId,
  userEmail,
  existingUsername,
  existingAvatarUrl,
  initialFullName = '',
  initialAvatarUrl = null,
}: {
  userId: string
  userEmail: string | null
  existingUsername: string
  existingAvatarUrl: string | null
  initialFullName?: string
  initialAvatarUrl?: string | null
}) {
  const router = useRouter()

  // step 1 = persona picker, 2 = the basics, 3 = make it yours
  const [step, setStep] = useState(1)
  const [persona, setPersona] = useState<Persona>('professional')

  // ── Universal Step 2 fields
  const [fullName, setFullName] = useState(initialFullName)
  const [email, setEmail] = useState(userEmail ?? '')

  // Pre-derive slug from name if the stored username is the auto-generated placeholder
  const derivedSlug =
    initialFullName && isAutoGenUsername(existingUsername)
      ? nameToSlug(initialFullName)
      : null
  const initialUsername = derivedSlug && derivedSlug.length >= 2 ? derivedSlug : existingUsername

  const [username, setUsername] = useState(initialUsername)
  const [usernameEdited, setUsernameEdited] = useState(false)
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>(
    derivedSlug && derivedSlug.length >= 2 ? 'checking' : 'idle'
  )
  const [stepError, setStepError] = useState<string | null>(null)

  // ── Professional
  const [title, setTitle] = useState('')
  const [company, setCompany] = useState('')
  const [phone, setPhone] = useState('')

  // ── Student
  const [university, setUniversity] = useState(() =>
    userEmail?.toLowerCase().endsWith('@uncw.edu') ? 'UNCW' : ''
  )
  const [major, setMajor] = useState('')
  const [expectedGraduation, setExpectedGraduation] = useState('')
  const [gradMonthDraft, setGradMonthDraft] = useState('')
  const [gradYearDraft, setGradYearDraft] = useState('')

  // ── Recruiter (also uses company above)
  const [department, setDepartment] = useState('')
  const [hiringFocus, setHiringFocus] = useState('')

  // ── Step 3 fields
  const [website, setWebsite] = useState('')
  const [linkedin, setLinkedin] = useState('')
  const [twitter, setTwitter] = useState('')
  const [instagram, setInstagram] = useState('')
  const [github, setGithub] = useState('')
  const [tiktok, setTiktok] = useState('')
  const [showMoreLinks, setShowMoreLinks] = useState(false)
  const [theme, setTheme] = useState('midnight')
  const [avatarUrl, setAvatarUrl] = useState<string | null>(existingAvatarUrl ?? initialAvatarUrl)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Run availability check for the pre-derived slug on mount
  useEffect(() => {
    if (derivedSlug && derivedSlug.length >= 2) {
      checkUsername(derivedSlug).then((result) => {
        setUsernameStatus(result.available ? 'available' : 'taken')
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Username helpers ──────────────────────────────────────────────────────

  function scheduleUsernameCheck(value: string) {
    setUsernameStatus('checking')
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!value || value.length < 2) {
      setUsernameStatus('invalid')
      return
    }
    debounceRef.current = setTimeout(async () => {
      const result = await checkUsername(value)
      setUsernameStatus(result.available ? 'available' : 'taken')
    }, 300)
  }

  function handleFullNameChange(value: string) {
    setFullName(value)
    if (!usernameEdited) {
      const slug = nameToSlug(value)
      if (slug.length >= 2) {
        setUsername(slug)
        scheduleUsernameCheck(slug)
      } else {
        setUsername('')
        setUsernameStatus('idle')
      }
    }
  }

  function handleUsernameChange(value: string) {
    const cleaned = value.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30)
    setUsername(cleaned)
    setUsernameEdited(true)
    scheduleUsernameCheck(cleaned)
  }

  // ── Field state lookup (for validation) ─────────────────────────────────

  function getFieldValue(key: string): string {
    switch (key) {
      case 'title':                return title
      case 'company':              return company
      case 'phones':               return phone
      case 'university':           return university
      case 'major':                return major
      case 'expected_graduation':  return expectedGraduation
      case 'department':           return department
      case 'hiring_focus':         return hiringFocus
      default:                     return ''
    }
  }

  // ── Step 2 validation + advance ──────────────────────────────────────────

  function handleNextStep() {
    if (!fullName.trim()) { setStepError('Full name is required.'); return }
    if (!email.trim()) { setStepError('Email is required.'); return }
    if (!username || username.length < 2) {
      setStepError('Please choose a card URL (at least 2 characters).')
      return
    }
    if (usernameStatus === 'taken') { setStepError('That URL is taken. Please choose another.'); return }
    if (usernameStatus === 'checking') { setStepError('Please wait while we check that URL.'); return }
    if (usernameStatus === 'invalid') { setStepError('Please enter a valid card URL.'); return }

    for (const fieldConfig of PERSONA_CONFIG[persona].onboardingFields) {
      const def = FIELD_DEFS[fieldConfig.key]
      const isRequired = fieldConfig.required ?? def.required ?? false
      if (!isRequired) continue
      if (!getFieldValue(fieldConfig.key).trim()) {
        setStepError(`${def.label} is required.`)
        return
      }
    }

    setStepError(null)
    setStep(3)
  }

  // ── Save ─────────────────────────────────────────────────────────────────

  async function handleSave() {
    setIsSaving(true)
    setSaveError(null)
    const result = await saveOnboardingProfile({
      persona,
      full_name: fullName,
      email,
      username,
      title,
      company,
      phone,
      university,
      major,
      expectedGraduation,
      department,
      hiringFocus,
      website,
      linkedin,
      twitter,
      instagram,
      github,
      tiktok,
      theme,
    })
    if (result.success && result.username) {
      router.push('/dashboard')
    } else {
      setSaveError(result.error ?? 'Something went wrong. Please try again.')
      setIsSaving(false)
    }
  }

  // ── Persona-specific field rendering (Step 2) ─────────────────────────────

  function renderPersonaField(fieldConfig: OnboardingFieldConfig) {
    const { key } = fieldConfig
    const def = FIELD_DEFS[key]
    const isRequired = fieldConfig.required ?? def.required ?? false

    const labelEl = (
      <label className={labelClass}>
        {def.label}
        {isRequired && <span className="text-red-500"> *</span>}
      </label>
    )

    switch (key) {
      case 'title':
        return (
          <div key={key}>
            {labelEl}
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={def.placeholder}
              className={inputClass}
            />
          </div>
        )
      case 'company':
        return (
          <div key={key}>
            {labelEl}
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder={def.placeholder}
              className={inputClass}
            />
          </div>
        )
      case 'phones':
        return (
          <div key={key}>
            {labelEl}
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(formatPhoneDisplay(e.target.value))}
              placeholder="(555) 000-0000"
              className={inputClass}
            />
          </div>
        )
      case 'university':
        return (
          <div key={key}>
            {labelEl}
            <input
              type="text"
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              placeholder={def.placeholder}
              className={inputClass}
            />
          </div>
        )
      case 'major':
        return (
          <div key={key}>
            {labelEl}
            <input
              type="text"
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              placeholder={def.placeholder}
              className={inputClass}
            />
          </div>
        )
      case 'expected_graduation': {
        const gradMonthNames = ['January','February','March','April','May','June','July','August','September','October','November','December']
        const baseYears = Array.from({ length: 11 }, (_, i) => String(2024 + i))
        const gradYears = gradYearDraft && !baseYears.includes(gradYearDraft) ? [gradYearDraft, ...baseYears] : baseYears
        return (
          <div key={key}>
            {labelEl}
            {def.hint && (
              <p className="mb-1 text-xs text-zinc-400 dark:text-zinc-500">{def.hint}</p>
            )}
            <div className="flex gap-2">
              <select
                value={gradMonthDraft}
                onChange={(e) => {
                  const m = e.target.value
                  setGradMonthDraft(m)
                  if (gradYearDraft && m) setExpectedGraduation(`${gradYearDraft}-${m}`)
                  else if (!m) setExpectedGraduation('')
                }}
                className={`${inputClass} flex-1`}
              >
                <option value="">Month</option>
                {gradMonthNames.map((name, i) => (
                  <option key={i} value={String(i + 1).padStart(2, '0')}>{name}</option>
                ))}
              </select>
              <select
                value={gradYearDraft}
                onChange={(e) => {
                  const y = e.target.value
                  setGradYearDraft(y)
                  if (y && gradMonthDraft) setExpectedGraduation(`${y}-${gradMonthDraft}`)
                  else if (!y) setExpectedGraduation('')
                }}
                className={`${inputClass} flex-1`}
              >
                <option value="">Year</option>
                {gradYears.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
        )
      }
      case 'department':
        return (
          <div key={key}>
            {labelEl}
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder={def.placeholder}
              className={inputClass}
            />
          </div>
        )
      case 'hiring_focus':
        return (
          <div key={key}>
            {labelEl}
            <input
              type="text"
              value={hiringFocus}
              onChange={(e) => setHiringFocus(e.target.value)}
              placeholder={def.placeholder}
              className={inputClass}
            />
          </div>
        )
      default:
        return null
    }
  }

  // ── Progress bar labels ──────────────────────────────────────────────────

  const stepLabels: Record<number, string> = {
    1: 'What describes you?',
    2: 'The basics',
    3: 'Make it yours',
  }

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto max-w-5xl px-4 py-4">
          <LinkfolLogo size="sm" />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">
        {/* Progress */}
        <div className="mb-8">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Step {step} of 3
            </span>
            <span className="text-sm text-zinc-400">{stepLabels[step]}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div
              className="h-1.5 rounded-full bg-zinc-900 transition-all duration-300 dark:bg-zinc-50"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        {/* ── Step 1: Persona picker ── */}
        {step === 1 && (
          <div className="max-w-2xl">
            <h1 className="mb-1 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              What best describes you?
            </h1>
            <p className="mb-8 text-sm text-zinc-500 dark:text-zinc-400">
              We&apos;ll tailor your card to show what matters most for your goals.
            </p>

            <div className="grid gap-4 sm:grid-cols-3">
              {PERSONAS.map((p) => {
                const config = PERSONA_CONFIG[p]
                const Icon = PERSONA_ICONS[p]
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setPersona(p)
                      setStep(2)
                    }}
                    className="flex flex-col items-start rounded-xl border-2 p-6 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 hover:border-zinc-400 dark:hover:border-zinc-500 border-zinc-200 dark:border-zinc-700"
                  >
                    <Icon className="mb-4 h-8 w-8 text-zinc-700 dark:text-zinc-300" />
                    <span className="mb-1 text-base font-semibold text-zinc-900 dark:text-zinc-50">
                      {config.label}
                    </span>
                    <span className="text-sm text-zinc-500 dark:text-zinc-400">
                      {config.description}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* ── Step 2: The basics ── */}
        {step === 2 && (
          <div className="max-w-xl">
            <h1 className="mb-1 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              The basics
            </h1>
            <p className="mb-8 text-sm text-zinc-500 dark:text-zinc-400">
              Let&apos;s get your card set up. You can always edit this later.
            </p>

            <p className="mb-6 text-xs text-zinc-400 dark:text-zinc-500">
              <span className="text-red-500">*</span> Required
            </p>

            <div className="space-y-5">
              {/* Universal fields */}
              <div>
                <label htmlFor="full_name" className={labelClass}>
                  Full name <span className="text-red-500">*</span>
                </label>
                <input
                  id="full_name"
                  type="text"
                  value={fullName}
                  onChange={(e) => handleFullNameChange(e.target.value)}
                  placeholder="Jane Smith"
                  className={inputClass}
                  autoFocus
                />
              </div>

              <div>
                <label htmlFor="email" className={labelClass}>
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@example.com"
                  className={inputClass}
                />
              </div>

              {/* Persona-specific fields */}
              {PERSONA_CONFIG[persona].onboardingFields.map((fieldConfig) =>
                renderPersonaField(fieldConfig)
              )}

              {/* Card URL */}
              <div>
                <label htmlFor="username" className={labelClass}>
                  Choose your card URL <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center overflow-hidden rounded-lg border border-zinc-200 focus-within:border-zinc-400 dark:border-zinc-700 dark:focus-within:border-zinc-500">
                  <span className="shrink-0 whitespace-nowrap border-r border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                    linkfol.com/
                  </span>
                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => handleUsernameChange(e.target.value)}
                    placeholder="yourname"
                    className="flex-1 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder:text-zinc-500"
                  />
                  <div className="pr-3">
                    {usernameStatus === 'checking' && (
                      <svg
                        className="h-4 w-4 animate-spin text-zinc-400"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                    )}
                    {usernameStatus === 'available' && (
                      <span className="text-sm font-medium text-green-600 dark:text-green-400">✓</span>
                    )}
                    {usernameStatus === 'taken' && (
                      <span className="text-sm font-medium text-red-500">✗</span>
                    )}
                  </div>
                </div>
                {usernameStatus === 'available' && (
                  <p className="mt-1 text-xs text-green-600 dark:text-green-400">Available!</p>
                )}
                {usernameStatus === 'taken' && (
                  <p className="mt-1 text-xs text-red-500">That URL is taken. Try something else.</p>
                )}
              </div>
            </div>

            {stepError && (
              <p className="mt-4 text-sm text-red-600 dark:text-red-400">{stepError}</p>
            )}

            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={() => { setStepError(null); setStep(1) }}
                className="rounded-lg border border-zinc-200 px-5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={handleNextStep}
                className="rounded-lg bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                Next →
              </button>
            </div>
          </div>
        )}

        {/* ── Step 3: Make it yours ── */}
        {step === 3 && (
          <div className="flex flex-col gap-10 lg:flex-row lg:gap-16">
            {/* Left: form */}
            <div className="max-w-xl flex-1">
              <h1 className="mb-1 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                Make it yours
              </h1>
              <p className="mb-8 text-sm text-zinc-500 dark:text-zinc-400">
                Add a photo and customize how your card looks.
              </p>

              <div className="space-y-8">
                {/* Photo */}
                <section className="space-y-3">
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Photo
                  </h2>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Add a photo so people recognize you
                  </p>
                  <AvatarUpload
                    userId={userId}
                    avatarUrl={avatarUrl}
                    fullName={fullName}
                    theme={theme}
                    onAvatarChange={setAvatarUrl}
                  />
                </section>

                {/* Links */}
                <section className="space-y-4">
                  <div>
                    <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Links
                    </h2>
                    <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                      Optional — you can add these later.
                    </p>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>Website</label>
                      <input
                        type="url"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder="https://yoursite.com"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>LinkedIn</label>
                      <input
                        type="url"
                        value={linkedin}
                        onChange={(e) => setLinkedin(e.target.value)}
                        placeholder="https://linkedin.com/in/username"
                        className={inputClass}
                      />
                    </div>
                    {(showMoreLinks || twitter || instagram || github || tiktok) ? (
                      <>
                        {[
                          { label: 'Twitter / X', value: twitter, set: setTwitter, placeholder: 'https://x.com/username' },
                          { label: 'Instagram', value: instagram, set: setInstagram, placeholder: 'https://instagram.com/username' },
                          { label: 'GitHub', value: github, set: setGithub, placeholder: 'https://github.com/username' },
                          { label: 'TikTok', value: tiktok, set: setTiktok, placeholder: 'https://tiktok.com/@username' },
                        ].map(({ label, value, set, placeholder }) => (
                          <div key={label}>
                            <label className={labelClass}>{label}</label>
                            <input
                              type="url"
                              value={value}
                              onChange={(e) => set(e.target.value)}
                              placeholder={placeholder}
                              className={inputClass}
                            />
                          </div>
                        ))}
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowMoreLinks(true)}
                        className="text-sm font-medium text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
                      >
                        + Add more links
                      </button>
                    )}
                  </div>
                </section>

                {/* Theme picker */}
                <section className="space-y-4">
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Card Theme
                  </h2>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">Pick a look for your card</p>
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {themes.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTheme(t.id)}
                        className={`flex-shrink-0 overflow-hidden border-2 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 ${
                          theme === t.id
                            ? 'border-zinc-900 dark:border-zinc-100'
                            : 'border-zinc-200 hover:border-zinc-400 dark:border-zinc-700 dark:hover:border-zinc-500'
                        }`}
                        style={{
                          borderRadius:
                            t.style.borderRadius === '0' ? '0.375rem' : t.style.borderRadius,
                          width: '80px',
                        }}
                        aria-label={`${t.name} theme`}
                        aria-pressed={theme === t.id}
                      >
                        <div
                          className="flex flex-col items-center px-2 py-3"
                          style={{ background: t.colors.background }}
                        >
                          <div
                            className="rounded-full"
                            style={{
                              width: '22px',
                              height: '22px',
                              background: getThemeCardColors(t.id).avatarGradient,
                              boxShadow: `0 0 0 2px ${t.colors.avatarRing}`,
                            }}
                          />
                          <div
                            style={{
                              height: '3px',
                              backgroundColor: t.colors.text,
                              width: '80%',
                              borderRadius: '2px',
                              marginTop: '8px',
                              opacity: 0.8,
                            }}
                          />
                          <div
                            style={{
                              height: '2px',
                              backgroundColor: t.colors.textSecondary,
                              width: '60%',
                              borderRadius: '2px',
                              marginTop: '4px',
                              opacity: 0.7,
                            }}
                          />
                          <div
                            style={{
                              height: '14px',
                              backgroundColor: t.colors.contactBg,
                              width: '90%',
                              borderRadius: t.style.innerRadius,
                              marginTop: '10px',
                              border: `1px solid ${t.colors.contactBorder}`,
                            }}
                          />
                        </div>
                        <div className="border-t border-zinc-200 bg-white py-1.5 text-center dark:border-zinc-700 dark:bg-zinc-900">
                          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                            {t.name}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              </div>

              {saveError && (
                <p className="mt-4 text-sm text-red-600 dark:text-red-400">{saveError}</p>
              )}

              <div className="mt-8 flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="rounded-lg border border-zinc-200 px-5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="rounded-lg bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  {isSaving ? 'Creating…' : 'Create my card →'}
                </button>
              </div>
            </div>

            {/* Right: live preview */}
            <div className="lg:w-72 lg:flex-shrink-0">
              <div className="lg:sticky lg:top-6">
                <p className="mb-4 text-center text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Preview
                </p>
                <BusinessCard
                  profile={{
                    id: userId,
                    username: username || 'preview',
                    full_name: fullName || null,
                    email: email || null,
                    title: persona === 'professional' ? (title || null) : null,
                    company: (persona === 'professional' || persona === 'recruiter') ? (company || null) : null,
                    bio: null,
                    avatar_url: avatarUrl,
                    phone: null,
                    website: website || null,
                    social_links: {
                      linkedin: linkedin || undefined,
                      twitter: twitter || undefined,
                      instagram: instagram || undefined,
                      github: github || undefined,
                      tiktok: tiktok || undefined,
                    },
                    theme,
                    plan: null,
                    stripe_customer_id: null,
                    subscription_id: null,
                    subscription_end_date: null,
                    referred_by: null,
                    created_at: '',
                    updated_at: '',
                    persona,
                    department: null,
                    phones: [],
                    work_address: null,
                    address_visibility: 'vcard_only',
                    location: null,
                    logo_url: null,
                    brand_color_primary: null,
                    brand_color_accent: null,
                    student_info: persona === 'student' ? {
                      university: university || undefined,
                      major: major || undefined,
                      expected_graduation: expectedGraduation || undefined,
                    } : null,
                    recruiter_info: persona === 'recruiter' ? {
                      hiring_focus: hiringFocus || undefined,
                    } : null,
                    card_layout: null,
                    card_back_fields: null,
                    resume_url: null,
                    resume_filename: null,
                  } satisfies Profile}
                  pageUrl="/preview"
                  theme={theme}
                  hasResume={false}
                />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
