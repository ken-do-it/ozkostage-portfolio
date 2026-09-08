'use client'

/**
 * [극단 관리 - 공지 목록 페이지] - /dashboard/company/notices
 *
 * company_admin이 소속 극단의 공지/소식 목록을 관리하는 페이지입니다.
 * - 제목, 고정 여부, 조회수, 작성일 표시
 * - 검색 기능
 * - 'use client': 검색이 실시간으로 동작
 */
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { useTranslations, useLocale } from 'next-intl'
import { formatDate } from '@/lib/date'

interface Notice {
  id: string
  title: string
  is_pinned: boolean | null
  view_count: number | null
  created_at: string | null
}

export default function CompanyNoticesPage() {
  const t = useTranslations('dashboard')
  const locale = useLocale()
  const tCommon = useTranslations('common')
  const [notices, setNotices] = useState<Notice[]>([])
  const [filtered, setFiltered] = useState<Notice[]>([])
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
        return router.push(profile.role === 'super_admin' ? '/dashboard/admin/notices' : '/dashboard')
      }

      const { data } = await supabase
        .from('notices')
        .select('id, title, is_pinned, view_count, created_at')
        .eq('company_id', profile.company_id)
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false })

      if (data) {
        setNotices(data)
        setFiltered(data)
      }
      setLoading(false)
    }
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!search) {
      setFiltered(notices)
    } else {
      setFiltered(notices.filter((n) =>
        n.title.toLowerCase().includes(search.toLowerCase())
      ))
    }
  }, [search, notices])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <p style={{ color: colors.blackLight }}>{tCommon('loading')}</p>
    </div>
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold" style={{ color: colors.black }}>
          📢 {t('noticeMgmt')}
        </h1>
        <Link href="/dashboard/company/notices/new"
          className="px-4 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
          style={{ backgroundColor: colors.green }}>
          {t('noticeAdd')}
        </Link>
      </div>
      <p className="text-sm mb-6" style={{ color: colors.blackLight }}>
        {t('noticeSubtitle')}
      </p>

      {/* 검색 */}
      <div className="mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`🔍 ${t('noticeSearch')}`}
          className="border-2 rounded-lg px-4 py-2 text-sm focus:outline-none w-full max-w-sm"
          style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
          onFocus={(e) => e.target.style.borderColor = colors.green}
          onBlur={(e) => e.target.style.borderColor = colors.border}
        />
      </div>

      <p className="text-xs mb-3" style={{ color: colors.blackLight }}>
        {t('noticeCount', { count: filtered.length })}
      </p>

      {/* 목록 */}
      <div className="rounded-xl border-2 overflow-hidden" style={{ borderColor: colors.border }}>
        <div className="grid grid-cols-5 px-6 py-3 text-xs font-semibold"
          style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
          <div className="col-span-2">{t('noticeColTitle')}</div>
          <div>{t('noticeColPinned')}</div>
          <div>{t('noticeColViews')}</div>
          <div>{t('noticeColManage')}</div>
        </div>

        {filtered.map((n) => (
          <div key={n.id} className="grid grid-cols-5 px-6 py-4 border-t items-center"
            style={{ borderColor: colors.border }}>
            <div className="col-span-2">
              <div className="font-medium text-sm" style={{ color: colors.black }}>
                {n.is_pinned && <span className="mr-1">📌</span>}
                {n.title}
              </div>
              <div className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
                {formatDate(n.created_at, locale)}
              </div>
            </div>
            <div>
              {n.is_pinned ? (
                <span className="text-xs px-2 py-0.5 rounded-full text-white"
                  style={{ backgroundColor: colors.gold }}>
                  {t('noticePinnedBadge')}
                </span>
              ) : (
                <span className="text-xs" style={{ color: colors.blackLight }}>-</span>
              )}
            </div>
            <div className="text-sm" style={{ color: colors.blackLight }}>
              {n.view_count}
            </div>
            <div>
              <Link href={`/dashboard/company/notices/${n.id}`}
                className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70"
                style={{ color: colors.blue, borderColor: colors.blue }}>
                {tCommon('edit')}
              </Link>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="px-6 py-12 text-center" style={{ color: colors.blackLight }}>
            {notices.length === 0 ? (
              <>
                {t('noticeEmpty')}{' '}
                <Link href="/dashboard/company/notices/new"
                  className="font-bold hover:underline" style={{ color: colors.green }}>
                  {t('noticeEmptyLink')}
                </Link>
              </>
            ) : t('noticeNoResult')}
          </div>
        )}
      </div>
    </div>
  )
}
