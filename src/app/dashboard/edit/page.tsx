import { redirect } from 'next/navigation'

export default async function EditProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const qs = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      value.forEach((v) => qs.append(key, v))
    } else if (value !== undefined) {
      qs.set(key, value)
    }
  }
  const query = qs.toString()
  redirect(query ? `/edit?${query}` : '/edit')
}
