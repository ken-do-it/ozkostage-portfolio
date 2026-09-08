/**
 * [관리자 - 이벤트 목록 페이지] - /dashboard/admin/events
 *
 * super_admin이 플랫폼에 등록된 모든 극단의 이벤트를 관리하는 페이지입니다.
 */
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { formatDateOnly, formatTimeRangeShort } from '@/lib/date'
import { eventHostLabel } from '@/lib/eventHost'
import { getLocale, getTranslations } from 'next-intl/server'
import DeleteEventButton from './_components/DeleteEventButton'

export default async function AdminEventsPage() {
  const supabase = await createClient()
  const locale = await getLocale()
  const t = await getTranslations('dashboard')
  const tCommon = await getTranslations('common')
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'super_admin') redirect('/dashboard')

  const { data: events } = await supabase
    .from('events')
    .select('id, title, event_date, event_time, event_end_time, location, fee, is_published, created_at, host_name, companies(name)')
    .order('event_date', { ascending: false })

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold" style={{ color: colors.black }}>
          🎪 {t('adminEvtTitle')}
        </h1>
        <Link href="/dashboard/company/events/new"
          className="px-4 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
          style={{ backgroundColor: colors.green }}>
          {t('adminEvtAdd')}
        </Link>
      </div>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {t('adminEvtSubtitle')}
      </p>

      {/* 데스크탑 테이블 */}
      <div className="hidden md:block rounded-xl border-2 overflow-hidden" style={{ borderColor: colors.border }}>
        <div className="grid grid-cols-6 px-6 py-3 text-xs font-semibold"
          style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
          <div className="col-span-2">{t('adminEvtColName')}</div>
          <div>{t('adminColCompany')}</div>
          <div>{t('adminEvtColDate')}</div>
          <div>{t('adminEvtColFee')}</div>
          <div className="text-right">{t('adminEvtColStatus')}</div>
        </div>

        {events?.map((ev) => {
          const company = ev.companies as unknown as { name: string } | null
          return (
            <div key={ev.id}
              className="grid grid-cols-6 px-6 py-4 border-t items-center"
              style={{ borderColor: colors.border }}>
              <div className="col-span-2">
                <div className="font-medium text-sm" style={{ color: colors.black }}>{ev.title}</div>
                {ev.location && (
                  <div className="text-xs mt-0.5" style={{ color: colors.blackLight }}>📍 {ev.location}</div>
                )}
              </div>
              <div className="text-sm" style={{ color: colors.blackLight }}>
                {/* 극단이 없는 이벤트는 직접 입력한 주최자를 대신 보여준다 */}
                {eventHostLabel(company?.name, ev.host_name) || '-'}
              </div>
              <div className="text-sm" style={{ color: colors.blackLight }}>
                {formatDateOnly(ev.event_date, locale, { month: 'short', day: 'numeric' })}
                {ev.event_time && (
                  <span className="ml-1 text-xs">{formatTimeRangeShort(ev.event_time, ev.event_end_time)}</span>
                )}
              </div>
              <div className="text-sm" style={{ color: colors.blackLight }}>
                {ev.fee === '0' ? t('adminEvtFree') : ev.fee || '-'}
              </div>
              {/* 비공개 칩이 있는 행과 없는 행의 버튼 끝선을 맞추려면 오른쪽 정렬이 필요하다 */}
              <div className="flex items-center justify-end gap-2">
                {!ev.is_published && (
                  <span className="text-xs px-2 py-0.5 rounded-full border whitespace-nowrap"
                    style={{ color: colors.blackLight, borderColor: colors.border }}>
                    {t('adminUnpublished')}
                  </span>
                )}
                <Link href={`/dashboard/company/events/${ev.id}`}
                  className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70 whitespace-nowrap"
                  style={{ color: colors.blue, borderColor: colors.blue }}>
                  {tCommon('edit')}
                </Link>
                <DeleteEventButton eventId={ev.id} />
              </div>
            </div>
          )
        })}

        {(!events || events.length === 0) && (
          <div className="px-6 py-12 text-center" style={{ color: colors.blackLight }}>
            {t('adminEvtEmpty')}
          </div>
        )}
      </div>

      {/* 모바일 카드 목록 */}
      <div className="md:hidden space-y-3">
        {events?.map((ev) => {
          const company = ev.companies as unknown as { name: string } | null
          return (
            <div key={ev.id} className="rounded-xl border-2 p-4" style={{ borderColor: colors.border }}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="font-semibold text-sm" style={{ color: colors.black }}>{ev.title}</div>
                  <div className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
                    {eventHostLabel(company?.name, ev.host_name) || '-'} · {ev.location ?? ''}
                  </div>
                </div>
                {!ev.is_published && (
                  <span className="text-xs px-2 py-0.5 rounded-full border shrink-0"
                    style={{ color: colors.blackLight, borderColor: colors.border }}>
                    {t('adminUnpublished')}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between mt-3">
                <div className="text-xs" style={{ color: colors.blackLight }}>
                  {formatDateOnly(ev.event_date, locale, { month: 'short', day: 'numeric' })}
                  {ev.event_time && ` ${formatTimeRangeShort(ev.event_time, ev.event_end_time)}`}
                  {' · '}{ev.fee === '0' ? t('adminEvtFree') : ev.fee || '-'}
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Link href={`/dashboard/company/events/${ev.id}`}
                    className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70 whitespace-nowrap"
                    style={{ color: colors.blue, borderColor: colors.blue }}>
                    {tCommon('edit')}
                  </Link>
                  <DeleteEventButton eventId={ev.id} />
                </div>
              </div>
            </div>
          )
        })}

        {(!events || events.length === 0) && (
          <div className="py-12 text-center" style={{ color: colors.blackLight }}>
            {t('adminEvtEmpty')}
          </div>
        )}
      </div>
    </div>
  )
}
