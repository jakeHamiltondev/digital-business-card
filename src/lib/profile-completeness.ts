import type { Profile } from './types'

export type MissingField = {
  label: string
  tab: 'basic' | 'contact' | 'social' | 'appearance' | 'resume'
}

export type CompletenessResult = {
  missingRequired: MissingField[]
  missingOptional: MissingField[]
}

export function getProfileCompleteness(profile: Profile): CompletenessResult {
  const missingRequired: MissingField[] = []
  const missingOptional: MissingField[] = []

  if (!profile.full_name?.trim()) missingRequired.push({ label: 'Full name', tab: 'basic' })
  if (!profile.email?.trim()) missingRequired.push({ label: 'Email', tab: 'basic' })

  const persona = profile.persona ?? 'professional'
  if (persona === 'professional' && !profile.title?.trim()) {
    missingRequired.push({ label: 'Job title', tab: 'basic' })
  } else if (persona === 'student' && !profile.student_info?.university?.trim()) {
    missingRequired.push({ label: 'University', tab: 'basic' })
  } else if (persona === 'recruiter' && !profile.company?.trim()) {
    missingRequired.push({ label: 'Company', tab: 'basic' })
  }

  if (!profile.avatar_url) missingOptional.push({ label: 'Photo', tab: 'basic' })
  if (!profile.bio?.trim()) missingOptional.push({ label: 'Bio', tab: 'basic' })
  if (!profile.social_links?.linkedin?.trim()) missingOptional.push({ label: 'LinkedIn', tab: 'social' })

  return { missingRequired, missingOptional }
}
