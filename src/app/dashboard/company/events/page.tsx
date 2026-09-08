'use client'

/**
 * [극단 관리 - 이벤트 목록 페이지] - /dashboard/company/events
 */
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { useTranslations, useLocale } from 'next-intl'
import { formatDateOnly, formatTimeRangeShort } from '@/lib/date'

interface Event {
  id: string
  title: string
  event_date: string
  event_time: string | null
  event_end_time: string | null
  location: string | null
  venue: string | null
  fee: string | null
  is_published: boolean
  created_at: string
}

export default function CompanyEventsPage() {
  const locale = useLocale()
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const [events, setEvents] = useState<Event[]>([])
  const [filtered, setFiltered] = useState<Event[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return router.push('/login')

      const { data: profile } = await supabase
        .from('users')
        .select('role, company_id')
        .eq('id', user.id)
        .single()

      if (!profile || (profile.role !== 'company_admin' && profile.role !== 'super_admin')) {
        return router.push('/dashboard')
      }
      if (!profile.company_id) {
        return router.push(profile.role === 'super_admin' ? '/dashboard/admin/events' : '/dashboard')
      }

      const { data } = await supabase
        .from('events')
        .select('id, title, event_date, event_time, event_end_time, location, venue, fee, is_published, created_at')
        .eq('company_id', profile.company_id)
        .order('event_date', { ascending: false })

      if (data) {
        setEvents(data)
        setFiltered(data)
      }
      setLoading(false)
    }
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!search) {
      setFiltered(events)
      return
    }
    setFiltered(events.filter((e) =>
      e.title.toLowerCase().includes(search.toLowerCase())
    ))
  }, [search, events])

  const handleDelete = async (id: string) => {
    if (!confirm(t('eventDeleteConfirm'))) return

    // RLS 에 막힌 DELETE 는 오류 없이 0행을 돌려준다. 되읽어 확인하지 않으면
    // 화면에서만 사라지고 DB 에는 그대로 남는다.
    const { data, error } = await supabase
      .from('events').delete().eq('id', id).select('id')

    if (error) {
      alert(`${t('eventDeleteFailed')}: ${error.message}`)
      return
    }
    if (!data || data.length === 0) {
      alert(t('formSaveBlocked'))
      return
    }

    setEvents((prev) => prev.filter((e) => e.id !== id))
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <p style={{ color: colors.blackLight }}>{tCommon('loading')}</p>
    </div>
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold" style={{ color: colors.black }}>
          🎪 {t('eventMgmt')}
        </h1>
        <Link href="/dashboard/company/events/new"
          className="px-4 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
          style={{ backgroundColor: colors.green }}>
          {t('eventListAdd')}
        </Link>
      </div>
      <p className="text-sm mb-6" style={{ color: colors.blackLight }}>
        {t('eventListSubtitle')}
      </p>

      {/* 검색 */}
      <div className="mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`🔍 ${t('eventListSearch')}`}
          className="border-2 rounded-lg px-4 py-2 text-sm focus:outline-none w-full max-w-sm"
          style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
          onFocus={(e) => e.target.style.borderColor = colors.green}
          onBlur={(e) => e.target.style.borderColor = colors.border}
        />
      </div>

      {/* 결과 수 */}
      <p className="text-xs mb-3" style={{ color: colors.blackLight }}>
        {t('eventListCount', { count: filtered.length })}
      </p>

      {/* 목록 테이블 */}
      <div className="rounded-xl border-2 overflow-hidden" style={{ borderColor: colors.border }}>
        <div className="grid grid-cols-5 px-6 py-3 text-xs font-semibold"
          style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
          <div className="col-span-2">{t('eventListColTitle')}</div>
          <div>{t('eventListColDate')}</div>
          <div>{t('eventListColFee')}</div>
          <div>{t('eventListColManage')}</div>
        </div>

        {filtered.map((ev) => (
          <div key={ev.id} className="grid grid-cols-5 px-6 py-4 border-t items-center"
            style={{ borderColor: colors.border }}>
            <div className="col-span-2">
              <div className="font-medium text-sm" style={{ color: colors.black }}>{ev.title}</div>
              <div className="flex gap-2 mt-0.5">
                {!ev.is_published && (
                  <span className="text-xs" style={{ color: colors.blackLight }}>🔒 {t('listUnpublished')}</span>
                )}
                {ev.location && (
                  <span className="text-xs" style={{ color: colors.blackLight }}>📍 {ev.location}</span>
                )}
              </div>
            </div>
            <div className="text-sm" style={{ color: colors.blackLight }}>
              {formatDateOnly(ev.event_date, locale, { month: 'short', day: 'numeric' })}
              {ev.event_time && (
                <span className="ml-1 text-xs">{formatTimeRangeShort(ev.event_time, ev.event_end_time)}</span>
              )}
            </div>
            <div className="text-sm" style={{ color: colors.blackLight }}>
              {ev.fee === '0' ? t('listFree') : ev.fee || '-'}
            </div>
            <div className="flex gap-2">
              <Link href={`/dashboard/company/events/${ev.id}`}
                className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70"
                style={{ color: colors.blue, borderColor: colors.blue }}>
                {tCommon('edit')}
              </Link>
              <button
                onClick={() => handleDelete(ev.id)}
                className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70"
                style={{ color: colors.red, borderColor: colors.red }}>
                {tCommon('delete')}
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="px-6 py-12 text-center" style={{ color: colors.blackLight }}>
            {events.length === 0 ? (
              <>
                {t('eventListEmpty')}{' '}
                <Link href="/dashboard/company/events/new"
                  className="font-bold hover:underline" style={{ color: colors.green }}>
                  {t('eventListEmptyLink')}
                </Link>
              </>
            ) : t('eventListNoResult')}
          </div>
        )}
      </div>
    </div>
  )
}
