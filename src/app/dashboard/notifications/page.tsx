import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { colors } from '@/lib/colors'
import { getTranslations, getLocale } from 'next-intl/server'
import { formatDate } from '@/lib/date'

export default async function NotificationsPage() {
  const t = await getTranslations('dashboard')
  const locale = await getLocale()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // 전체 알림 조회 (최신순)
  const { data: notifications } = await supabase
    .from('notifications')
    .select('id, title, body, created_at, is_read')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const list = notifications ?? []

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-2" style={{ color: colors.black }}>
        🔔 {t('notifTitle')}
      </h1>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {t('notifSubtitle')}
      </p>

      {list.length === 0 ? (
        <div className="rounded-xl border-2 py-16 text-center"
          style={{ borderColor: colors.border }}>
          <p className="text-sm" style={{ color: colors.blackLight }}>{t('notifEmpty')}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {list.map(n => (
            <div
              key={n.id}
              className="rounded-xl border-2 p-4"
              style={{
                borderColor: n.is_read ? colors.border : colors.gold,
                backgroundColor: n.is_read ? 'transparent' : colors.gold + '10',
              }}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold" style={{ color: colors.black }}>
                    {!n.is_read && <span className="inline-block w-2 h-2 rounded-full mr-2 mb-0.5" style={{ backgroundColor: colors.gold }} />}
                    {n.title}
                  </p>
                  <p className="text-sm mt-1" style={{ color: colors.blackLight }}>{n.body}</p>
                </div>
                <p className="text-xs flex-shrink-0" style={{ color: colors.blackLight }}>
                  {formatDate(n.created_at, locale, { month: 'long', day: 'numeric' })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
