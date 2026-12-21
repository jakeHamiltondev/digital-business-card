'use client'

// Layout C — Executive Classic
// Paper-like, serif typography, theme-driven color palette. No photo.

import localFont from 'next/font/local'
import { QRCodeSVG } from 'qrcode.react'
import type { LayoutFaceProps } from '../types'
import { getPersonaConfig } from '@/lib/persona-config'
import { generateCardColors, getContrastColor, type CardColorTokens } from '@/lib/color-utils'
import { getThemeCardColors } from '@/lib/themes'
import SaveContactButton from '../shared/SaveContactButton'

// Cormorant Garamond — local fonts so builds never depend on Google Fonts network
const cormorant = localFont({
  src: [
    { path: '../../../fonts/cormorant-garamond-500.woff2', weight: '500', style: 'normal' },
    { path: '../../../fonts/cormorant-garamond-600.woff2', weight: '600', style: 'normal' },
    { path: '../../../fonts/cormorant-garamond-500-italic.woff2', weight: '500', style: 'italic' },
    { path: '../../../fonts/cormorant-garamond-600-italic.woff2', weight: '600', style: 'italic' },
  ],
  display: 'swap',
})

const SHADOW = '0 18px 40px -18px rgba(10,20,40,0.45), 0 2px 6px rgba(10,20,40,0.12)'

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (digits.length === 0) return raw
  if (digits.length <= 3) return `(${digits}`
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`
}

function Rule({ color }: { color: string }) {
  return (
    <div
      style={{
        width: 64,
        height: 1,
        background: color,
        margin: '12px auto',
      }}
    />
  )
}

// ── Front ─────────────────────────────────────────────────────────────────────

export function ExecutiveFront({ profile, userIsPro, hasResume }: LayoutFaceProps) {
  const vcardCfg = getPersonaConfig(profile.persona).vcard
  const hasBrandColors = userIsPro && !!profile.brand_color_primary
  const cc: CardColorTokens = hasBrandColors
    ? generateCardColors(profile.brand_color_primary, profile.brand_color_accent)
    : getThemeCardColors(profile.theme)

  const orgDisplay = vcardCfg.orgSource === 'university'
    ? (profile.student_info?.university ?? null)
    : (profile.company ?? null)

  const titleDisplay = vcardCfg.titleSource === 'major'
    ? (profile.student_info?.major ?? null)
    : (profile.title ?? profile.department ?? null)

  // Prefer personal location; fall back to work address city/state
  const addrDisplay = profile.location ?? (() => {
    if (profile.address_visibility === 'public' && profile.work_address) {
      const a = profile.work_address
      const cs = [a.city, a.state].filter(Boolean).join(', ')
      return cs || a.country || null
    }
    return null
  })()

  const phones =
    (profile.phones?.length ?? 0) > 0
      ? profile.phones
      : profile.phone
        ? [{ type: 'mobile' as const, number: profile.phone }]
        : []

  const primaryPhone = phones?.[0]?.number ?? null

  const contactItems = [
    addrDisplay,
    primaryPhone ? formatPhone(primaryPhone) : null,
    profile.email,
  ].filter(Boolean) as string[]

  return (
    <div
      style={{
        width: 280,
        minHeight: 420,
        borderRadius: 18,
        overflow: 'hidden',
        background: cc.bg,
        boxShadow: SHADOW,
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '20px 24px',
      }}
    >
      {/* ── Brand section: logo + company name, vertically centered in upper half ── */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
        }}
      >
        {userIsPro && profile.logo_url && (profile.front_identity_display ?? 'both') !== 'name_only' && (
          <img
            src={profile.logo_url}
            alt="Logo"
            style={{ height: 96, maxWidth: 200, objectFit: 'contain', marginBottom: 14 }}
          />
        )}

        {/* Company / university name — fallback label when logo doesn't include text */}
        {orgDisplay && (profile.front_identity_display ?? 'both') !== 'logo_only' && (
          <p
            style={{
              fontFamily: cormorant.style.fontFamily,
              fontWeight: 500,
              fontSize: 11,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: cc.textMuted,
              textAlign: 'center',
              opacity: 0.7,
              margin: 0,
            }}
          >
            {orgDisplay}
          </p>
        )}
      </div>

      <Rule color={cc.buttonBg} />

      {/* ── Person section: name + title + rule + contacts, centered in lower half ── */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
        }}
      >
        {/* Full name — small-caps */}
        <h1
          style={{
            fontFamily: cormorant.style.fontFamily,
            fontWeight: 500,
            fontSize: 28,
            fontVariant: 'small-caps',
            color: cc.text,
            textAlign: 'center',
            lineHeight: 1.1,
            margin: 0,
          }}
        >
          {profile.full_name || profile.username}
        </h1>

        {/* Title — italic */}
        {titleDisplay && (
          <p
            style={{
              fontFamily: cormorant.style.fontFamily,
              fontStyle: 'italic',
              fontWeight: 500,
              fontSize: 17,
              color: cc.textMuted,
              textAlign: 'center',
              marginTop: 4,
            }}
          >
            {titleDisplay}
          </p>
        )}

        <Rule color={cc.buttonBg} />

        {/* Contact stack */}
        {contactItems.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
            {contactItems.map((item, i) => (
              <p
                key={i}
                style={{
                  fontFamily: cormorant.style.fontFamily,
                  fontWeight: 500,
                  fontSize: 12,
                  color: cc.textMuted,
                  textAlign: 'center',
                  margin: 0,
                }}
              >
                {item}
              </p>
            ))}
            {hasResume && (
              <a
                href={`/${profile.username}/resume`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontFamily: cormorant.style.fontFamily,
                  fontWeight: 500,
                  fontSize: 12,
                  color: cc.iconColor,
                  textDecoration: 'underline',
                  textUnderlineOffset: '3px',
                  marginTop: 2,
                }}
                onClick={e => e.stopPropagation()}
              >
                View Resume ↗
              </a>
            )}
          </div>
        )}

        {/* View Resume — shown when no other contact items exist but resume is available */}
        {hasResume && contactItems.length === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
            <a
              href={`/${profile.username}/resume`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontFamily: cormorant.style.fontFamily,
                fontWeight: 500,
                fontSize: 12,
                color: cc.iconColor,
                textDecoration: 'underline',
                textUnderlineOffset: '3px',
                marginTop: 2,
              }}
              onClick={e => e.stopPropagation()}
            >
              View Resume ↗
            </a>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Back ──────────────────────────────────────────────────────────────────────

export function ExecutiveBack({ profile, pageUrl, userIsPro, hasResume }: LayoutFaceProps) {
  const vcardCfg = getPersonaConfig(profile.persona).vcard
  const hasBrandColors = userIsPro && !!profile.brand_color_primary
  const cc: CardColorTokens = hasBrandColors
    ? generateCardColors(profile.brand_color_primary, profile.brand_color_accent)
    : getThemeCardColors(profile.theme)

  // QR dots must read against cc.qrBg (always white).
  // Dark-bg themes: use cc.bg (dark) as dots. Light-bg themes: use cc.text (also dark).
  const qrDot = getContrastColor(cc.bg) === '#ffffff' ? cc.bg : cc.text

  const orgDisplay = vcardCfg.orgSource === 'university'
    ? (profile.student_info?.university ?? null)
    : (profile.company ?? null)

  // Company location — shown in header alongside logo and company name
  const addrDisplay = (() => {
    if (profile.address_visibility === 'public' && profile.work_address) {
      const a = profile.work_address
      const cs = [a.city, a.state].filter(Boolean).join(', ')
      return cs || a.country || null
    }
    return profile.location ?? null
  })()

  const phones =
    (profile.phones?.length ?? 0) > 0
      ? profile.phones
      : profile.phone
        ? [{ type: 'mobile' as const, number: profile.phone }]
        : []

  const primaryPhone = phones?.[0]?.number ?? null
  const selectedFields = profile.card_back_fields
  const showQR = !selectedFields || selectedFields.includes('qr')
  const sl = profile.social_links

  const contactItems: string[] = []
  if (primaryPhone && (!selectedFields || selectedFields.includes('phone')))
    contactItems.push(formatPhone(primaryPhone))
  // email omitted — already shown on the front
  // location omitted — shown in header alongside company name
  if (sl?.linkedin && (!selectedFields || selectedFields.includes('linkedin')))
    contactItems.push(sl.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\//, '').replace(/\/$/, ''))
  if (sl?.twitter && (!selectedFields || selectedFields.includes('twitter')))
    contactItems.push(sl.twitter.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))
  if (sl?.instagram && (!selectedFields || selectedFields.includes('instagram')))
    contactItems.push(sl.instagram.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))
  if (sl?.github && (!selectedFields || selectedFields.includes('github')))
    contactItems.push(sl.github.replace(/^https?:\/\/(www\.)?github\.com\//, '').replace(/\/$/, ''))
  if (sl?.tiktok && (!selectedFields || selectedFields.includes('tiktok')))
    contactItems.push(sl.tiktok.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))
  if (profile.website && (!selectedFields || selectedFields.includes('website')))
    contactItems.push(profile.website.replace(/^https?:\/\//, ''))

  // Enforce layout limit: max 4 with QR on, 6 without (trims legacy over-limit data)
  const cappedItems = contactItems.slice(0, showQR ? 4 : 6)

  return (
    <div
      style={{
        width: 280,
        minHeight: 420,
        borderRadius: 18,
        overflow: 'hidden',
        background: cc.bg,
        boxShadow: SHADOW,
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
        transform: 'rotateY(180deg)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '32px 24px 24px',
      }}
    >
      {/* ── Top: logo + company name + location + rule ── */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        {userIsPro && profile.logo_url && (
          <img
            src={profile.logo_url}
            alt="Logo"
            style={{
              height: 62,
              maxWidth: 180,
              objectFit: 'contain',
            }}
          />
        )}

        {orgDisplay && (
          <p
            style={{
              fontFamily: cormorant.style.fontFamily,
              fontWeight: 600,
              fontSize: 16,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: cc.text,
              textAlign: 'center',
            }}
          >
            {orgDisplay}
          </p>
        )}

        {addrDisplay && (
          <p
            style={{
              fontFamily: cormorant.style.fontFamily,
              fontWeight: 500,
              fontSize: 12,
              color: cc.text,
              textAlign: 'center',
              margin: 0,
              opacity: 0.65,
            }}
          >
            {addrDisplay}
          </p>
        )}

        <div style={{ width: 64, height: 1, background: cc.buttonBg }} />
      </div>

      {/* ── Middle: contact rows ── */}
      {(cappedItems.length > 0 || (hasResume && (!selectedFields || selectedFields.includes('resume')))) && (
        <div
          style={{
            marginTop: 20,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
            width: '100%',
          }}
        >
          {cappedItems.map((item, i) => (
            <p
              key={i}
              style={{
                fontFamily: cormorant.style.fontFamily,
                fontWeight: 500,
                fontSize: 13,
                color: cc.text,
                textAlign: 'center',
                margin: 0,
                opacity: 0.85,
              }}
            >
              {item}
            </p>
          ))}
          {hasResume && (!selectedFields || selectedFields.includes('resume')) && (
            <a
              href={`/${profile.username}/resume`}
              style={{
                fontFamily: cormorant.style.fontFamily,
                fontWeight: 500,
                fontSize: 13,
                color: cc.text,
                textAlign: 'center',
                margin: 0,
                opacity: 0.85,
                textDecoration: 'underline',
                display: 'block',
              }}
              onClick={e => e.stopPropagation()}
            >
              Resume
            </a>
          )}
        </div>
      )}

      {/* Spacer pushes QR + save to bottom */}
      <div style={{ flex: 1 }} />

      {/* ── Bottom: QR + save button ── */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          width: '100%',
        }}
      >
        {showQR && (
          <div
            style={{
              background: cc.qrBg,
              borderRadius: 10,
              padding: 6,
            }}
          >
            <QRCodeSVG
              value={`${pageUrl}?qr=1`}
              size={72}
              marginSize={1}
              fgColor={qrDot}
              bgColor={cc.qrBg}
            />
          </div>
        )}

        <SaveContactButton
          profile={profile}
          bg={cc.buttonBg}
          textColor={cc.buttonText}
        />
      </div>
      {!userIsPro && (
        <p
          style={{
            fontSize: 9,
            color: cc.textMuted,
            textAlign: 'center',
            marginTop: 'auto',
            opacity: 0.5,
            letterSpacing: '0.04em',
          }}
        >
          Made with Linkfol
        </p>
      )}
    </div>
  )
}
