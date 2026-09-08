'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { colors } from '@/lib/colors'
import { fetchUserContacts } from '@/lib/userContacts'
import { formatDate } from '@/lib/date'
import { useLocale, useTranslations } from 'next-intl'

interface Application {
  id: string
  status: string
  message: string | null
  created_at: string
  users: { id: string; name: string } | null
  companies: { id: string; name: string; slug: string } | null
}

export default function AdminApplicationsPage() {
  const locale = useLocale()
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const [supabase] = useState(createClient)
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected'>('pending')
  const [processing, setProcessing] = useState<string | null>(null)
  // 연락처는 관계형 조인으로 못 가져온다 (user_contacts 뷰가 권한을 판단한다)
  const [emails, setEmails] = useState<Map<string, string | null>>(new Map())

  const fetchApplications = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('company_applications')
      .select(`
        id, status, message, created_at,
        users ( id, name ),
        companies ( id, name, slug )
      `)
      .eq('status', filter)
      .order('created_at', { ascending: false })

    const apps = (data ?? []) as unknown as Application[]
    setApplications(apps)

    const contacts = await fetchUserContacts(supabase, apps.map((a) => a.users?.id))
    setEmails(new Map([...contacts].map(([id, c]) => [id, c.email])))
    setLoading(false)
  }, [supabase, filter])

  useEffect(() => { queueMicrotask(fetchApplications) }, [fetchApplications])

  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    setProcessing(id)
    const res = await fetch(`/api/company-applications/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })
    if (res.ok) {
      setApplications(prev => prev.filter(a => a.id !== id))
    }
    setProcessing(null)
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-2" style={{ color: colors.black }}>
        🏛️ {t('adminAppTitle')}
      </h1>
      <p className="text-sm mb-6" style={{ color: colors.blackLight }}>
        {t('adminAppSubtitle')}
      </p>

      {/* 필터 탭 */}
      <div className="flex gap-2 mb-6">
        {(['pending', 'approved', 'rejected'] as const).map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className="px-4 py-1.5 rounded-full text-sm font-medium border-2 transition"
            style={{
              backgroundColor: filter === s ? colors.green : 'transparent',
              color: filter === s ? '#fff' : colors.blackLight,
              borderColor: filter === s ? colors.green : colors.border,
            }}>
            {s === 'pending' ? t('adminAppTabPending')
              : s === 'approved' ? t('adminAppTabApproved') : t('adminAppTabRejected')}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm py-8 text-center" style={{ color: colors.blackLight }}>{tCommon('loading')}</p>
      ) : applications.length === 0 ? (
        <div className="text-center py-16 rounded-2xl border-2" style={{ borderColor: colors.border }}>
          <p className="text-sm" style={{ color: colors.blackLight }}>
            {filter === 'pending' ? t('adminAppEmptyPending')
              : filter === 'approved' ? t('adminAppEmptyApproved') : t('adminAppEmptyRejected')}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {applications.map(app => (
            <div key={app.id} className="rounded-2xl border-2 p-5"
              style={{ borderColor: colors.border }}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  {/* 신청자 */}
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm text-white font-bold"
                      style={{ backgroundColor: colors.green }}>
                      {(app.users?.name ?? '?').charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-sm" style={{ color: colors.black }}>
                        {app.users?.name}
                      </p>
                      <p className="text-xs" style={{ color: colors.blackLight }}>
                        {app.users?.id ? emails.get(app.users.id) : null}
                      </p>
                    </div>
                  </div>

                  {/* 신청 극단 */}
                  <p className="text-sm mt-2" style={{ color: colors.blackLight }}>
                    {t('adminAppCompanyLabel')}: <span className="font-semibold" style={{ color: colors.black }}>
                      {app.companies?.name}
                    </span>
                  </p>

                  {/* 신청 메시지 */}
                  {app.message && (
                    <div className="mt-2 p-3 rounded-lg text-xs"
                      style={{ backgroundColor: colors.borderA22, color: colors.blackLight }}>
                      {app.message}
                    </div>
                  )}

                  <p className="text-xs mt-2" style={{ color: colors.blackLight }}>
                    {t('adminAppDateLabel')}: {formatDate(app.created_at, locale)}
                  </p>
                </div>

                {/* 액션 버튼 */}
                {filter === 'pending' && (
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleAction(app.id, 'approve')}
                      disabled={processing === app.id}
                      className="px-4 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
                      style={{ backgroundColor: processing === app.id ? colors.blackLight : colors.green }}>
                      {t('adminAppApprove')}
                    </button>
                    <button
                      onClick={() => handleAction(app.id, 'reject')}
                      disabled={processing === app.id}
                      className="px-4 py-2 rounded-lg text-sm font-bold border-2 transition hover:opacity-70"
                      style={{ borderColor: colors.red, color: colors.red }}>
                      {t('adminAppReject')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
