import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import ProfileForm from '@/app/dashboard/ProfileForm'
import DangerZone from '@/app/dashboard/edit/DangerZone'
import { getResumeEntries } from '@/app/actions/resume'
import { isPro } from '@/lib/subscription'
import type { Profile } from '@/lib/types'

export const metadata: Metadata = {
  title: 'Edit Profile | Linkfol',
}

export default async function EditPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/?next=/edit')
  }

  const [{ data: existing }, { count: resumeCount }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    supabase.from('resume_entries').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
  ])

  const profile = existing as Profile | null
  const hasResume = (resumeCount ?? 0) > 0 || !!profile?.resume_url

  if (!profile) {
    redirect('/dashboard')
  }

  const canAccessBuilder = isPro(profile) || profile.email === 'jh0695@gmail.com'

  const resumeEntries = canAccessBuilder ? await getResumeEntries(user.id) : []

  let resumeSignedUrl: string | null = null
  if (profile.resume_url) {
    const admin = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } },
    )
    const { data: signedData } = await admin.storage
      .from('resumes')
      .createSignedUrl(profile.resume_url, 3600)
    resumeSignedUrl = signedData?.signedUrl ?? null
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <main className="mx-auto max-w-3xl space-y-8 px-4 py-10 pb-36 md:pb-20">
        <ProfileForm
          profile={profile}
          userId={user.id}
          hasResume={hasResume}
          resumeEntries={resumeEntries}
          resumeSignedUrl={resumeSignedUrl}
          canAccessBuilder={canAccessBuilder}
        />

        <DangerZone />
      </main>
    </div>
  )
}
