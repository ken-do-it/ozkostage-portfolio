import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { colors } from '@/lib/colors'
import NotificationBanner from '@/components/NotificationBanner'
import { getTranslations } from 'next-intl/server'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [
    { data: profile },
    { count: bookmarkCount },
    { count: applicationCount },
    { count: reviewCount },
    { data: unreadNotifications },
  ] = await Promise.all([
    supabase.from('users').select('name, role').eq('id', user.id).single(),
    supabase.from('bookmarks').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase.from('audition_applications').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase.from('reviews').select('id', { count: 'exact', head: true }).eq('user_id', user.id).eq('is_deleted', false),
    supabase.from('notifications').select('id, title, body, created_at').eq('user_id', user.id).eq('is_read', false).order('created_at', { ascending: false }),
  ])

  if (!profile) redirect('/login')

  const t = await getTranslations('dashboard')

  const stats = [
    { icon: '🔖', label: t('bookmarkedProductions'), count: bookmarkCount ?? 0, color: colors.green, href: '/dashboard/bookmarks' },
    { icon: '📝', label: t('appliedAuditions'), count: applicationCount ?? 0, color: colors.blue, href: '/dashboard/applications' },
    { icon: '💬', label: t('writtenReviews'), count: reviewCount ?? 0, color: colors.gold, href: '/dashboard/profile' },
  ]

  return (
    <div>
      <NotificationBanner notifications={unreadNotifications ?? []} />
      <h1 className="text-2xl font-bold mb-2" style={{ color: colors.black }}>
        {t('greeting', { name: profile.name })}
      </h1>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {t('subtitle')}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((s) => (
          <Link key={s.href} href={s.href}
            className="rounded-xl border-2 p-6 hover:opacity-80 transition"
            style={{ borderColor: colors.border }}>
            <div className="text-2xl mb-2">{s.icon}</div>
            <div className="font-bold" style={{ color: colors.black }}>{s.label}</div>
            <div className="text-3xl font-bold mt-2" style={{ color: s.color }}>{s.count}</div>
          </Link>
        ))}
      </div>
    </div>
  )
}