'use client'

/**
 * [극단 관리 - 오디션 지원자 목록] - /dashboard/company/auditions/[id]/applicants
 *
 * company_admin이 특정 오디션 공고의 지원자 목록을 관리하는 페이지입니다.
 * - 지원서 목록: 지원자 이름, 지원 동기, 포트폴리오, 지원일 표시
 * - 지원 상태 변경: pending → reviewed → accepted / rejected
 * - 관리자 메모 저장 기능 (지원자에게 비공개)
 * - 'use client': 상태 변경, 메모 저장이 클라이언트에서 동작
 */
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { useTranslations, useLocale } from 'next-intl'
import { fetchUserContacts, type UserContact } from '@/lib/userContacts'
import { formatDate } from '@/lib/date'

interface Applicant {
  id: string
  status: string
  message: string | null
  portfolio_url: string | null
  admin_note: string | null
  created_at: string
  users: {
    id: string
    name: string
    instagram_url: string | null
    is_artist_public: boolean | null
  } | null
}

interface AuditionInfo {
  id: string
  title: string
  type: string
  status: string
}

export default function AuditionApplicantsPage() {
  const t = useTranslations('dashboard')
  const locale = useLocale()
  const tCommon = useTranslations('common')

  const [audition, setAudition] = useState<AuditionInfo | null>(null)
  const [applicants, setApplicants] = useState<Applicant[]>([])
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [noteEditing, setNoteEditing] = useState<string | null>(null)
  const [noteValues, setNoteValues] = useState<Record<string, string>>({})
  // 연락처는 관계형 조인으로 못 가져온다 (user_contacts 뷰가 권한을 판단한다)
  const [contacts, setContacts] = useState<Map<string, UserContact>>(new Map())
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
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
      // 오디션 정보 조회 (권한 확인 포함)
      let auditionQuery = supabase
        .from('auditions')
        .select('id, title, type, status')
        .eq('id', id)
      if (profile.role !== 'super_admin') {
        if (!profile.company_id) return router.push('/dashboard')
        auditionQuery = auditionQuery.eq('company_id', profile.company_id)
      }
      const { data: auditionData } = await auditionQuery.single()

      if (!auditionData) {
        router.push('/dashboard/company/auditions')
        return
      }
      setAudition({ ...auditionData, status: auditionData.status ?? 'open' })

      // 지원자 목록 조회 (users JOIN)
      const { data: applicantsData } = await supabase
        .from('audition_applications')
        .select(`
          id, status, message, portfolio_url, admin_note, created_at,
          users ( id, name, instagram_url, is_artist_public )
        `)
        .eq('audition_id', id)
        .order('created_at', { ascending: true })

      if (applicantsData) {
        const apps = applicantsData as unknown as Applicant[]
        setApplicants(apps)
        setContacts(await fetchUserContacts(supabase, apps.map((a) => a.users?.id)))
        // 메모 초기값 설정
        const notes: Record<string, string> = {}
        applicantsData.forEach((a) => {
          notes[a.id] = (a as { admin_note: string | null }).admin_note || ''
        })
        setNoteValues(notes)
      }
      setLoading(false)
    }
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  // 지원 상태 변경
  const handleStatusChange = async (applicationId: string, newStatus: string) => {
    setSavingId(applicationId)
    const { error } = await supabase
      .from('audition_applications')
      .update({ status: newStatus })
      .eq('id', applicationId)

    if (!error) {
      setApplicants((prev) =>
        prev.map((a) => a.id === applicationId ? { ...a, status: newStatus } : a)
      )

      // 합격/불합격 시 지원자에게 알림 생성
      if (newStatus === 'accepted' || newStatus === 'rejected') {
        const applicant = applicants.find((a) => a.id === applicationId)
        if (applicant?.users?.id && audition) {
          await supabase.from('notifications').insert({
            user_id: applicant.users.id,
            type: 'audition_result',
            title: newStatus === 'accepted' ? '🎉 오디션 합격을 축하합니다!' : '오디션 결과 안내',
            body: newStatus === 'accepted'
              ? `"${audition.title}" 오디션에 합격하셨습니다. 주최 단체에서 곧 연락드릴 예정입니다.`
              : `"${audition.title}" 오디션에 아쉽게도 합격하지 못하셨습니다. 다음 기회에 도전해 주세요.`,
            is_read: false,
          })
        }
      }
    }
    setSavingId(null)
  }

  // 관리자 메모 저장
  const handleNoteSave = async (applicationId: string) => {
    setSavingId(applicationId)
    const { error } = await supabase
      .from('audition_applications')
      .update({ admin_note: noteValues[applicationId] || null })
      .eq('id', applicationId)

    if (!error) {
      setApplicants((prev) =>
        prev.map((a) =>
          a.id === applicationId ? { ...a, admin_note: noteValues[applicationId] || null } : a
        )
      )
      setNoteEditing(null)
    }
    setSavingId(null)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return { label: t('statusPending'), color: colors.staff }
      case 'reviewed': return { label: t('statusReviewed'), color: colors.blue }
      case 'accepted': return { label: t('statusAccepted'), color: colors.green }
      case 'rejected': return { label: t('statusRejected'), color: colors.red }
      default: return { label: status, color: colors.blackLight }
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'cast': return t('castActors')
      case 'staff': return t('castStaff')
      case 'both': return `${t('castActors')}+${t('castStaff')}`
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
      {/* 헤더 */}
      <div className="flex items-center gap-2 mb-1">
        <Link href="/dashboard/company/auditions"
          className="text-sm hover:opacity-70 transition"
          style={{ color: colors.green }}>
          {t('applicantsBack')}
        </Link>
      </div>

      <div className="flex items-center justify-between mb-2 mt-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: colors.black }}>
            👥 {t('applicantsTitle')}
          </h1>
          {audition && (
            <p className="text-sm mt-1" style={{ color: colors.blackLight }}>
              {audition.title} ({getTypeLabel(audition.type)})
            </p>
          )}
        </div>
        <div className="text-sm px-3 py-1 rounded-full"
          style={{ backgroundColor: colors.border, color: colors.blackLight }}>
          {t('applicantsTotalCount', { count: applicants.length })}
        </div>
      </div>

      {/* 통계 요약 */}
      {applicants.length > 0 && (
        <div className="grid grid-cols-4 gap-3 mb-6 mt-6">
          {(['pending', 'reviewed', 'accepted', 'rejected'] as const).map((s) => {
            const badge = getStatusBadge(s)
            const count = applicants.filter((a) => a.status === s).length
            return (
              <div key={s} className="rounded-xl border-2 p-4 text-center"
                style={{ borderColor: colors.border }}>
                <div className="text-2xl font-bold" style={{ color: badge.color }}>{count}</div>
                <div className="text-xs mt-1" style={{ color: colors.blackLight }}>{badge.label}</div>
              </div>
            )
          })}
        </div>
      )}

      {/* 지원자 목록 */}
      {applicants.length > 0 ? (
        <div className="flex flex-col gap-4">
          {applicants.map((app) => {
            const statusBadge = getStatusBadge(app.status)
            return (
              <div key={app.id} className="rounded-xl border-2 p-5"
                style={{ borderColor: colors.border }}>

                <div className="flex items-start justify-between gap-4 mb-4">
                  {/* 지원자 정보 */}
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold" style={{ color: colors.black }}>
                        {app.users?.name || t('applicantsNoName')}
                      </p>
                      {app.users?.is_artist_public && (
                        <Link href={`/artists/${app.users.id}`} target="_blank"
                          className="text-xs px-2 py-0.5 rounded-full hover:opacity-70 transition"
                          style={{ backgroundColor: colors.gold + '33', color: colors.black }}>
                          {t('applicantsViewProfile')}
                        </Link>
                      )}
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
                      {app.users?.id ? contacts.get(app.users.id)?.email : null}
                    </p>
                    <div className="flex gap-3 mt-1">
                      {app.users?.id && contacts.get(app.users.id)?.phone && (
                        <p className="text-xs" style={{ color: colors.blackLight }}>
                          📞 {contacts.get(app.users.id)?.phone}
                        </p>
                      )}
                      {app.users?.instagram_url && (
                        <a href={app.users.instagram_url} target="_blank" rel="noopener noreferrer"
                          className="text-xs hover:opacity-70 transition"
                          style={{ color: colors.blackLight }}>
                          📷 {t('applicantsInstagram')}
                        </a>
                      )}
                    </div>
                    <p className="text-xs mt-1" style={{ color: colors.blackLight }}>
                      {t('applicantsAppliedDate')} {formatDate(app.created_at, locale)}
                    </p>
                  </div>

                  {/* 상태 변경 */}
                  <div className="flex-shrink-0">
                    <select
                      value={app.status}
                      onChange={(e) => handleStatusChange(app.id, e.target.value)}
                      disabled={savingId === app.id}
                      className="text-xs px-3 py-1.5 rounded-lg border-2 focus:outline-none"
                      style={{
                        borderColor: statusBadge.color,
                        color: statusBadge.color,
                        backgroundColor: statusBadge.color + '11'
                      }}>
                      <option value="pending">{t('statusPending')}</option>
                      <option value="reviewed">{t('statusReviewed')}</option>
                      <option value="accepted">{t('statusAccepted')}</option>
                      <option value="rejected">{t('statusRejected')}</option>
                    </select>
                  </div>
                </div>

                {/* 지원 동기 */}
                {app.message && (
                  <div className="rounded-lg p-3 mb-3"
                    style={{ backgroundColor: colors.borderA44 }}>
                    <p className="text-xs font-semibold mb-1" style={{ color: colors.blackLight }}>
                      {t('applicantsMotivation')}
                    </p>
                    <p className="text-sm whitespace-pre-line" style={{ color: colors.black }}>
                      {app.message}
                    </p>
                  </div>
                )}

                {/* 포트폴리오 */}
                {app.portfolio_url && (
                  <a href={app.portfolio_url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs hover:opacity-70 transition mb-3"
                    style={{ color: colors.blue }}>
                    🔗 {t('applicantsPortfolio')}
                  </a>
                )}

                {/* 관리자 메모 */}
                <div className="mt-2">
                  {noteEditing === app.id ? (
                    <div>
                      <textarea
                        value={noteValues[app.id] || ''}
                        onChange={(e) => setNoteValues((prev) => ({ ...prev, [app.id]: e.target.value }))}
                        rows={3}
                        className="w-full border-2 rounded-lg px-3 py-2 text-sm focus:outline-none transition resize-none"
                        style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
                        onFocus={(e) => e.target.style.borderColor = colors.green}
                        onBlur={(e) => e.target.style.borderColor = colors.border}
                        placeholder={t('applicantsMemoPlaceholder')} />
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => handleNoteSave(app.id)}
                          disabled={savingId === app.id}
                          className="text-xs px-3 py-1.5 rounded-lg text-white transition hover:opacity-80"
                          style={{ backgroundColor: colors.green }}>
                          {savingId === app.id ? t('applicantsSaving') : tCommon('save')}
                        </button>
                        <button
                          onClick={() => {
                            setNoteEditing(null)
                            setNoteValues((prev) => ({ ...prev, [app.id]: app.admin_note || '' }))
                          }}
                          className="text-xs px-3 py-1.5 rounded-lg border transition hover:opacity-70"
                          style={{ color: colors.blackLight, borderColor: colors.border }}>
                          {tCommon('cancel')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setNoteEditing(app.id)}
                      className="text-xs hover:opacity-70 transition"
                      style={{ color: app.admin_note ? colors.blue : colors.blackLight }}>
                      📌 {app.admin_note || t('applicantsMemoAdd')}
                    </button>
                  )}
                </div>

              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-16 rounded-xl border-2"
          style={{ borderColor: colors.border }}>
          <div className="text-4xl mb-3">📭</div>
          <p className="font-medium" style={{ color: colors.black }}>{t('applicantsEmpty')}</p>
          <p className="text-sm mt-1" style={{ color: colors.blackLight }}>
            {t('applicantsEmptyHint')}
          </p>
        </div>
      )}
    </div>
  )
}
