'use client'

/**
 * [내 지원서 현황 페이지] - /dashboard/applications
 */
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { useTranslations, useLocale } from 'next-intl'
import { formatDate } from '@/lib/date'

type ApplicationWithAudition = {
  id: string
  status: string
  message: string | null
  portfolio_url: string | null
  created_at: string
  auditions: {
    id: string
    title: string
    type: string
    deadline: string | null
    companies: { name: string; slug: string } | null
  } | null
}

export default function MyApplicationsPage() {
  const t = useTranslations('dashboard')
  const locale = useLocale()
  const tCommon = useTranslations('common')
  const [applications, setApplications] = useState<ApplicationWithAudition[]>([])
  const [loading, setLoading] = useState(true)
  const [cancelingId, setCancelingId] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return router.push('/login')

      const { data } = await supabase
        .from('audition_applications')
        .select(`
          id, status, message, portfolio_url, created_at,
          auditions (
            id, title, type, deadline,
            companies ( name, slug )
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      setApplications((data ?? []) as unknown as ApplicationWithAudition[])
      setLoading(false)
    }
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleCancel = async (applicationId: string) => {
    if (!confirm(t('appsCancelConfirm'))) return
    setCancelingId(applicationId)
    const { error } = await supabase
      .from('audition_applications')
      .delete()
      .eq('id', applicationId)

    if (!error) {
      setApplications((prev) => prev.filter((a) => a.id !== applicationId))
    }
    setCancelingId(null)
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
      <h1 className="text-2xl font-bold mb-2" style={{ color: colors.black }}>
        📝 {t('appsTitle')}
      </h1>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {t('appsCount', { count: applications.length })}
      </p>

      {applications.length > 0 ? (
        <div className="flex flex-col gap-4">
          {applications.map((app) => {
            const statusBadge = getStatusBadge(app.status)
            const audition = app.auditions
            const canCancel = app.status === 'pending'
            return (
              <div key={app.id} className="rounded-xl border-2 p-5"
                style={{ borderColor: colors.border }}>

                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    {/* 극단명 */}
                    {audition?.companies && (
                      <p className="text-xs mb-1" style={{ color: colors.green }}>
                        🏛️ {audition.companies.name}
                      </p>
                    )}

                    {/* 공고 제목 */}
                    {audition ? (
                      <Link href={`/auditions/${audition.id}`}
                        className="font-bold text-base hover:opacity-70 transition"
                        style={{ color: colors.black }}>
                        {audition.title}
                      </Link>
                    ) : (
                      <p className="font-bold text-base" style={{ color: colors.blackLight }}>
                        {t('deletedNotice')}
                      </p>
                    )}

                    {/* 유형 + 마감일 */}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {audition && (
                        <span className="text-xs px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: colors.border, color: colors.blackLight }}>
                          {getTypeLabel(audition.type)}
                        </span>
                      )}
                      {audition?.deadline && (
                        <span className="text-xs px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: colors.border, color: colors.blackLight }}>
                          {t('deadlineLabel')} {formatDate(audition.deadline, locale)}
                        </span>
                      )}
                      <span className="text-xs px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: colors.border, color: colors.blackLight }}>
                        {t('appliedAt')} {formatDate(app.created_at, locale)}
                      </span>
                    </div>

                    {/* 지원 메시지 미리보기 */}
                    {app.message && (
                      <p className="text-xs mt-3 line-clamp-2" style={{ color: colors.blackLight }}>
                        💬 {app.message}
                      </p>
                    )}
                    {app.portfolio_url && (
                      <a href={app.portfolio_url} target="_blank" rel="noopener noreferrer"
                        className="text-xs mt-1 inline-block hover:opacity-70 transition"
                        style={{ color: colors.blue }}>
                        🔗 {t('portfolioLink')}
                      </a>
                    )}
                  </div>

                  {/* 오른쪽: 상태 + 취소 버튼 */}
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <span className="text-xs px-3 py-1.5 rounded-full text-white font-medium"
                      style={{ backgroundColor: statusBadge.color }}>
                      {statusBadge.label}
                    </span>
                    {canCancel && (
                      <button
                        onClick={() => handleCancel(app.id)}
                        disabled={cancelingId === app.id}
                        className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70"
                        style={{ borderColor: colors.border, color: colors.blackLight }}>
                        {cancelingId === app.id ? t('canceling') : t('cancelBtn')}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-16 rounded-xl border-2"
          style={{ borderColor: colors.border }}>
          <div className="text-4xl mb-3">📝</div>
          <p className="font-medium mb-1" style={{ color: colors.black }}>{t('appsEmpty')}</p>
          <p className="text-sm mb-4" style={{ color: colors.blackLight }}>
            {t('appsEmptyHint')}
          </p>
          <Link href="/auditions"
            className="inline-block px-6 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
            style={{ backgroundColor: colors.green }}>
            {t('viewAuditions')}
          </Link>
        </div>
      )}
    </div>
  )
}
