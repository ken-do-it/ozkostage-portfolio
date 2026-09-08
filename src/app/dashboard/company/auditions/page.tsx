'use client'

/**
 * [극단 관리 - 오디션 목록 페이지] - /dashboard/company/auditions
 *
 * company_admin이 자신의 극단 오디션/모집 공고를 관리하는 페이지입니다.
 * - 소속 극단의 오디션 목록을 테이블로 표시
 * - 검색 + 필터 기능: 공고명 검색, 상태(모집중/마감), 유형(배우/스태프), 지역 필터
 * - 필터 조건이 있으면 초기화 버튼 표시
 * - 'use client': 검색/필터링이 실시간으로 동작하여 클라이언트 컴포넌트로 구현
 */
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { LOCATION_VALUES } from '@/lib/locations'
import { useTranslations, useLocale } from 'next-intl'
import { formatDate } from '@/lib/date'

// 오디션 목록 아이템 타입
interface Audition {
  id: string
  title: string
  type: string       // 'cast' | 'staff' | 'both'
  status: string | null     // 'open' | 'closed'
  location: string | null
  deadline: string | null
  is_published: boolean | null
  created_at: string | null
}

export default function CompanyAuditionsPage() {
  const t = useTranslations('dashboard')
  const locale = useLocale()
  const tCommon = useTranslations('common')
  const tLoc = useTranslations('locations')
  // 전체 오디션 목록 (DB에서 불러온 원본)
  const [auditions, setAuditions] = useState<Audition[]>([])
  // 검색/필터 적용 후 화면에 표시할 목록
  const [filtered, setFiltered] = useState<Audition[]>([])
  // 필터 상태값
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const [filterLocation, setFilterLocation] = useState('all')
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
        return router.push(profile.role === 'super_admin' ? '/dashboard/admin/auditions' : '/dashboard')
      }

      const { data } = await supabase
        .from('auditions')
        .select('id, title, type, status, location, deadline, is_published, created_at')
        .eq('company_id', profile.company_id)
        .order('created_at', { ascending: false })

      if (data) {
        setAuditions(data)
        setFiltered(data)
      }
      setLoading(false)
    }
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

  // 검색 + 필터 적용
  useEffect(() => {
    let result = auditions

    if (search) {
      result = result.filter((a) =>
        a.title.toLowerCase().includes(search.toLowerCase())
      )
    }
    if (filterStatus !== 'all') {
      result = result.filter((a) => a.status === filterStatus)
    }
    if (filterType !== 'all') {
      result = result.filter((a) => a.type === filterType)
    }
    if (filterLocation !== 'all') {
      result = result.filter((a) => a.location === filterLocation)
    }

    setFiltered(result)
  }, [search, filterStatus, filterType, filterLocation, auditions])

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'cast': return t('audListTypeCast')
      case 'staff': return t('audListTypeStaff')
      case 'both': return t('audListTypeBoth')
      default: return type
    }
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
          🎤 {t('auditionMgmt')}
        </h1>
        <Link href="/dashboard/company/auditions/new"
          className="px-4 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
          style={{ backgroundColor: colors.green }}>
          {t('audListAdd')}
        </Link>
      </div>
      <p className="text-sm mb-6" style={{ color: colors.blackLight }}>
        {t('audListSubtitle')}
      </p>

      {/* 검색 + 필터 */}
      <div className="flex flex-wrap gap-3 mb-6">
        {/* 검색 */}
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`🔍 ${t('audListSearch')}`}
          className="border-2 rounded-lg px-4 py-2 text-sm focus:outline-none flex-1 min-w-40"
          style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
          onFocus={(e) => e.target.style.borderColor = colors.green}
          onBlur={(e) => e.target.style.borderColor = colors.border}
        />
        {/* 상태 필터 */}
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
          className="border-2 rounded-lg px-3 py-2 text-sm focus:outline-none"
          style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}>
          <option value="all">{t('audListStatusAll')}</option>
          <option value="open">{t('audListStatusOpen')}</option>
          <option value="closed">{t('audListStatusClosed')}</option>
        </select>
        {/* 유형 필터 */}
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)}
          className="border-2 rounded-lg px-3 py-2 text-sm focus:outline-none"
          style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}>
          <option value="all">{t('audListTypeAll')}</option>
          <option value="cast">{t('audListTypeCast')}</option>
          <option value="staff">{t('audListTypeStaff')}</option>
          <option value="both">{t('audListTypeBoth')}</option>
        </select>
        {/* 지역 필터 */}
        <select value={filterLocation} onChange={(e) => setFilterLocation(e.target.value)}
          className="border-2 rounded-lg px-3 py-2 text-sm focus:outline-none"
          style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}>
          <option value="all">{t('audListLocationAll')}</option>
          {LOCATION_VALUES.map((loc) => (
            <option key={loc} value={loc}>
              {tLoc(`names.${loc}` as Parameters<typeof tLoc>[0])}
            </option>
          ))}
        </select>
        {/* 필터 초기화 */}
        {(search || filterStatus !== 'all' || filterType !== 'all' || filterLocation !== 'all') && (
          <button
            onClick={() => { setSearch(''); setFilterStatus('all'); setFilterType('all'); setFilterLocation('all') }}
            className="px-3 py-2 rounded-lg text-sm border transition hover:opacity-70"
            style={{ color: colors.red, borderColor: colors.red }}>
            {t('audListReset')}
          </button>
        )}
      </div>

      {/* 결과 수 */}
      <p className="text-xs mb-3" style={{ color: colors.blackLight }}>
        {t('audListCount', { count: filtered.length })}
      </p>

      {/* 목록 테이블 */}
      <div className="rounded-xl border-2 overflow-hidden" style={{ borderColor: colors.border }}>
        <div className="grid grid-cols-6 px-6 py-3 text-xs font-semibold"
          style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
          <div>{t('audListColTitle')}</div>
          <div>{t('audListColLocation')}</div>
          <div>{t('audListColType')}</div>
          <div>{t('audListColStatus')}</div>
          <div>{t('audListColDeadline')}</div>
          <div>{t('audListColManage')}</div>
        </div>

        {filtered.map((a) => (
          <div key={a.id} className="grid grid-cols-6 px-6 py-4 border-t items-center"
            style={{ borderColor: colors.border }}>
            <div>
              <div className="font-medium text-sm" style={{ color: colors.black }}>{a.title}</div>
              {!a.is_published && (
                <span className="text-xs" style={{ color: colors.blackLight }}>{t('prodPrivate')}</span>
              )}
              </div>
              <div>
              {a.location ? (
                <span className="text-xs px-2 py-1 rounded-full"
                  style={{ backgroundColor: colors.gold + '33', color: colors.black }}>
                  📍 {a.location}
                </span>
              ) : (
                <span className="text-xs" style={{ color: colors.blackLight }}>-</span>
              )}
              </div>
            <div className="text-sm" style={{ color: colors.blackLight }}>
              {getTypeLabel(a.type)}
            </div>
            <div>
              <span className="text-xs px-2 py-1 rounded-full text-white"
                style={{ backgroundColor: a.status === 'open' ? colors.green : colors.blackLight }}>
                {a.status === 'open' ? t('audListStatusOpen') : t('audListStatusClosed')}
              </span>
            </div>
            <div className="text-xs" style={{ color: colors.blackLight }}>
              {a.deadline ? formatDate(a.deadline, locale) : '-'}
            </div>
            <div className="flex gap-2">
              <Link href={`/dashboard/company/auditions/${a.id}/applicants`}
                className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70"
                style={{ color: colors.green, borderColor: colors.green }}>
                {t('audListApplicants')}
              </Link>
              <Link href={`/dashboard/company/auditions/${a.id}`}
                className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70"
                style={{ color: colors.blue, borderColor: colors.blue }}>
                {tCommon('edit')}
              </Link>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="px-6 py-12 text-center" style={{ color: colors.blackLight }}>
            {auditions.length === 0 ? (
              <>
                {t('audListEmpty')}{' '}
                <Link href="/dashboard/company/auditions/new"
                  className="font-bold hover:underline" style={{ color: colors.green }}>
                  {t('audListEmptyLink')}
                </Link>
              </>
            ) : t('audListNoResult')}
          </div>
        )}
      </div>
    </div>
  )
}
