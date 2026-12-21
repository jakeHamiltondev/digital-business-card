'use client'

import { useState, useRef, useEffect, useId } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { getOtpPostLoginDest } from '@/app/actions/auth'

interface Props {
  next?: string
  save?: string
  variant?: 'light' | 'dark'
  emailInputId?: string
}

export default function EmailOtpFlow({ next, save, variant = 'light', emailInputId }: Props) {
  const router = useRouter()
  const reactId = useId()
  const id = emailInputId ?? `email-otp-${reactId}`

  const [step, setStep] = useState<'email' | 'code'>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [countdown, setCountdown] = useState(0)

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  function startCountdown() {
    setCountdown(60)
    timerRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(timerRef.current!)
          return 0
        }
        return c - 1
      })
    }, 1000)
  }

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current)
  }, [])

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) { setError('Enter your email address.'); return }
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true },
    })

    setLoading(false)
    if (otpError) { setError(otpError.message); return }

    setStep('code')
    startCountdown()
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault()
    if (code.length !== 6) { setError('Enter the 6-digit code from your email.'); return }
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code,
      type: 'email',
    })

    if (verifyError) {
      setLoading(false)
      const msg = verifyError.message.toLowerCase()
      if (msg.includes('expired')) {
        setError('Code expired — tap Resend to get a new one.')
      } else if (msg.includes('invalid') || msg.includes('wrong')) {
        setError('Incorrect code. Check your email and try again.')
      } else if (msg.includes('rate') || msg.includes('too many')) {
        setError('Too many attempts. Please wait a moment and try again.')
      } else {
        setError(verifyError.message)
      }
      return
    }

    try {
      const dest = await getOtpPostLoginDest({ save, next })
      router.push(dest)
    } catch {
      setLoading(false)
      setError('Something went wrong. Please try again.')
    }
  }

  async function handleResend() {
    if (countdown > 0 || loading) return
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true },
    })

    setLoading(false)
    if (otpError) { setError(otpError.message); return }
    setCode('')
    startCountdown()
  }

  const dark = variant === 'dark'

  const inputCls = dark
    ? 'w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none'
    : 'w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:placeholder:text-zinc-500'

  const btnCls = dark
    ? 'w-full rounded-xl bg-white px-6 py-3 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-100 disabled:opacity-50'
    : 'w-full rounded-xl bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200'

  const dividerLineCls = dark ? 'bg-zinc-700' : 'bg-zinc-200 dark:bg-zinc-800'
  const dividerTextCls = dark ? 'text-zinc-600' : 'text-zinc-400 dark:text-zinc-600'
  const errorCls = dark ? 'text-xs text-red-400' : 'text-xs text-red-600 dark:text-red-400'
  const metaCls = dark ? 'text-xs text-zinc-500' : 'text-xs text-zinc-400 dark:text-zinc-500'
  const changeCls = dark
    ? 'underline text-zinc-400 hover:text-zinc-200'
    : 'underline text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200'

  return (
    <div className="w-full">
      <div className="mb-4 flex items-center gap-3">
        <div className={`h-px flex-1 ${dividerLineCls}`} />
        <span className={`text-xs font-medium ${dividerTextCls}`}>or</span>
        <div className={`h-px flex-1 ${dividerLineCls}`} />
      </div>

      {step === 'email' ? (
        <form onSubmit={handleSendOtp} className="flex flex-col gap-2">
          <label htmlFor={id} className="sr-only">Email address</label>
          <input
            id={id}
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(null) }}
            placeholder="your@email.com"
            autoComplete="email"
            className={inputCls}
          />
          {error && <p className={errorCls} role="alert">{error}</p>}
          <button type="submit" disabled={loading} className={btnCls}>
            {loading ? 'Sending…' : 'Continue with email'}
          </button>
        </form>
      ) : (
        <div className="flex flex-col gap-2">
          <p className={metaCls}>
            Sent to {email} ·{' '}
            <button
              type="button"
              onClick={() => { setStep('email'); setCode(''); setError(null) }}
              className={changeCls}
            >
              Change email
            </button>
          </p>
          <form onSubmit={handleVerify} className="flex flex-col gap-2">
            <label htmlFor={`${id}-code`} className="sr-only">6-digit code</label>
            <input
              id={`${id}-code`}
              type="text"
              value={code}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, '').slice(0, 6)
                setCode(v)
                setError(null)
              }}
              placeholder="000000"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              className={`${inputCls} text-center text-lg tracking-[0.5em]`}
              autoFocus
            />
            {error && <p className={errorCls} role="alert">{error}</p>}
            <button type="submit" disabled={loading || code.length !== 6} className={btnCls}>
              {loading ? 'Verifying…' : 'Verify code'}
            </button>
          </form>
          <button
            type="button"
            onClick={handleResend}
            disabled={countdown > 0 || loading}
            className={`${metaCls} disabled:opacity-50 ${countdown === 0 && !loading ? changeCls : ''}`}
          >
            {countdown > 0 ? `Resend code in ${countdown}s` : 'Resend code'}
          </button>
        </div>
      )}
    </div>
  )
}
