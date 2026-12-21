'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { Persona, StudentInfo, RecruiterInfo, PhoneEntry } from '@/lib/types'

const RESERVED_SLUGS = new Set([
  'login', 'signin', 'signup', 'logout', 'auth', 'dashboard',
  'edit', 'privacy', 'terms', 'api',
])

export async function checkUsername(username: string): Promise<{ available: boolean }> {
  if (!username || username.length < 2) return { available: false }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { available: false }

  const clean = username.toLowerCase().replace(/[^a-z0-9-]/g, '')
  if (!clean || clean.length < 2) return { available: false }
  if (RESERVED_SLUGS.has(clean)) return { available: false }

  const { data } = await supabase
    .from('profiles')
    .select('id')
    .ilike('username', clean)
    .neq('id', user.id)
    .maybeSingle()

  return { available: !data }
}

export async function saveOnboardingProfile(data: {
  persona: Persona
  full_name: string
  email: string
  username: string
  // Professional
  title: string
  company: string
  phone: string
  // Student
  university: string
  major: string
  expectedGraduation: string
  // Recruiter
  department: string
  hiringFocus: string
  // Step 3
  website: string
  linkedin: string
  twitter: string
  instagram: string
  github: string
  tiktok: string
  theme: string
}): Promise<{ success: boolean; error: string | null; username?: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Not authenticated' }

  const username = data.username.toLowerCase().trim()
  if (!username) return { success: false, error: 'Username is required' }
  if (RESERVED_SLUGS.has(username)) return { success: false, error: 'That username is not available' }

  const { data: existing } = await supabase
    .from('profiles')
    .select('id')
    .ilike('username', username)
    .neq('id', user.id)
    .maybeSingle()
  if (existing) return { success: false, error: 'That username is already taken' }

  const social_links: Record<string, string> = {}
  for (const [platform, value] of Object.entries({
    linkedin: data.linkedin,
    twitter: data.twitter,
    instagram: data.instagram,
    github: data.github,
    tiktok: data.tiktok,
  })) {
    if (value?.trim()) social_links[platform] = value.trim()
  }

  const phoneDigits = data.phone ? data.phone.replace(/\D/g, '') || null : null
  const phones: PhoneEntry[] = phoneDigits ? [{ type: 'mobile', number: phoneDigits }] : []

  // Build card_back_fields: QR on, max 4 contact fields (priority: email, phone, linkedin, website, then others)
  const backFieldCandidates: string[] = []
  if (data.email.trim()) backFieldCandidates.push('email')
  if (phoneDigits) backFieldCandidates.push('phone')
  if (data.linkedin.trim()) backFieldCandidates.push('linkedin')
  if (data.website.trim()) backFieldCandidates.push('website')
  if (data.twitter.trim()) backFieldCandidates.push('twitter')
  if (data.instagram.trim()) backFieldCandidates.push('instagram')
  if (data.github.trim()) backFieldCandidates.push('github')
  if (data.tiktok.trim()) backFieldCandidates.push('tiktok')
  const card_back_fields = [...backFieldCandidates.slice(0, 4), 'qr']

  const student_info: StudentInfo | null =
    data.persona === 'student'
      ? {
          university: data.university.trim() || undefined,
          major: data.major.trim() || undefined,
          expected_graduation: data.expectedGraduation || undefined,
        }
      : null

  const recruiter_info: RecruiterInfo | null =
    data.persona === 'recruiter'
      ? { hiring_focus: data.hiringFocus.trim() || undefined }
      : null

  const { error } = await supabase
    .from('profiles')
    .update({
      username,
      persona: data.persona,
      full_name: data.full_name.trim() || null,
      title: data.title.trim() || null,
      company: data.company.trim() || null,
      department: data.department.trim() || null,
      phones,
      email: data.email.trim() || null,
      website: data.website.trim() || null,
      social_links,
      theme: data.theme || 'midnight',
      student_info,
      recruiter_info,
      card_back_fields,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id)

  if (error) return { success: false, error: error.message }

  revalidatePath(`/${username}`)
  return { success: true, error: null, username }
}
