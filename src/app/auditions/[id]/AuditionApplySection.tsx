'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'
import { toUserMessage } from '@/lib/dbErrors'

export default function AuditionApplySection({
  auditionId,
  isOpen,
}: {
  auditionId: string
  isOpen: boolean
}) {
  const [userId, setUserId] = useState<string | null>(null)
  const [alreadyApplied, setAlreadyApplied] = useState(false)
  const [message, setMessage] = useState('')
  const [portfolioUrl, setPortfolioUrl] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [error, setError] = useState('')
  const t = useTranslations('auditions')
  const tCommon = useTranslations('common')
  const supabase = createClient()

  useEffect(() => {
    const init = async () => {
      // getUser: 저장된 JWT 를 그대로 믿지 않고 서버에 확인한다 (삭제·차단된 계정 차단)
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUserId(user.id)
        const { data: existing } = await supabase
          .from('audition_applications')
          .select('id')
          .eq('audition_id', auditionId)
          .eq('user_id', user.id)
          .maybeSingle()
        if (existing) setAlreadyApplied(true)
      }
      setLoading(false)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auditionId])

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) return
    setSubmitting(true)
    setError('')

    const { error: insertError } = await supabase
      .from('audition_applications')
      .insert({
        audition_id: auditionId,
        user_id: userId,
        message: message || null,
        portfolio_url: portfolioUrl || null,
        status: 'pending',
      })

    if (insertError) {
      setError(toUserMessage(insertError, t('applyFailed')))
      setSubmitting(false)
      return
    }

    setSubmitSuccess(true)
    setAlreadyApplied(true)
    setSubmitting(false)
  }

  if (loading) {
    return (
      <div className="rounded-xl border-2 p-6 flex items-center justify-center"
        style={{ borderColor: colors.border, minHeight: '8rem' }}>
        <p className="text-sm" style={{ color: colors.blackLight }}>{tCommon('loading')}</p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border-2 p-6"
      style={{ borderColor: colors.border }}>

      {submitSuccess ? (
        <div className="text-center py-4">
          <div className="text-4xl mb-3">✅</div>
          <p className="font-bold mb-1" style={{ color: colors.black }}>{t('applyDoneTitle')}</p>
          <p className="text-sm" style={{ color: colors.blackLight }}>
            {t('applyDoneDesc')}<br />{t('applyDoneDesc2')}
          </p>
          <Link href="/dashboard/applications"
            className="mt-4 block text-center text-sm px-4 py-2 rounded-lg border transition hover:opacity-70"
            style={{ color: colors.green, borderColor: colors.green }}>
            {t('viewMyApplications')}
          </Link>
        </div>
      ) : alreadyApplied ? (
        <div className="text-center py-4">
          <div className="text-4xl mb-3">📝</div>
          <p className="font-bold mb-1" style={{ color: colors.black }}>{t('alreadyAppliedTitle')}</p>
          <p className="text-sm" style={{ color: colors.blackLight }}>
            {t('alreadyAppliedDesc')}
          </p>
          <Link href="/dashboard/applications"
            className="mt-4 block text-center text-sm px-4 py-2 rounded-lg border transition hover:opacity-70"
            style={{ color: colors.green, borderColor: colors.green }}>
            {t('viewMyApplications')}
          </Link>
        </div>
      ) : !isOpen ? (
        <div className="text-center py-4">
          <div className="text-4xl mb-3">🔒</div>
          <p className="font-bold mb-1" style={{ color: colors.blackLight }}>{t('closedTitle')}</p>
        </div>
      ) : !userId ? (
        <div className="text-center py-4">
          <div className="text-4xl mb-3">🎤</div>
          <p className="font-bold mb-2" style={{ color: colors.black }}>{t('applyHeading')}</p>
          <p className="text-sm mb-4" style={{ color: colors.blackLight }}>
            {t('applyLoginRequired')}
          </p>
          <Link href="/login"
            className="block w-full text-center px-4 py-3 rounded-xl text-sm font-bold text-white transition hover:opacity-80"
            style={{ backgroundColor: colors.green }}>
            {t('applyLoginBtn')}
          </Link>
          <Link href="/signup"
            className="block w-full text-center px-4 py-3 rounded-xl text-sm font-bold border transition hover:opacity-70 mt-2"
            style={{ color: colors.black, borderColor: colors.border }}>
            {t('applySignupBtn')}
          </Link>
        </div>
      ) : (
        <form onSubmit={handleApply}>
          <h3 className="font-bold mb-4" style={{ color: colors.black }}>{t('applyHeading')}</h3>

          <div className="mb-4">
            <label className="block text-xs font-semibold mb-1" style={{ color: colors.black }}>
              {t('applyMessageLabel')}
              <span className="font-normal ml-1" style={{ color: colors.blackLight }}>{tCommon('optional')}</span>
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              className="w-full border-2 rounded-lg px-3 py-2 text-sm focus:outline-none transition resize-none"
              style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border}
              placeholder={t('applyMessagePlaceholder')} />
          </div>

          <div className="mb-5">
            <label className="block text-xs font-semibold mb-1" style={{ color: colors.black }}>
              {t('applyPortfolioLabel')}
              <span className="font-normal ml-1" style={{ color: colors.blackLight }}>{tCommon('optional')}</span>
            </label>
            <input
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              className="w-full border-2 rounded-lg px-3 py-2 text-sm focus:outline-none transition"
              style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border}
              placeholder="https://..." />
          </div>

          {error && (
            <p className="text-xs mb-3" style={{ color: colors.red }}>{error}</p>
          )}

          <button type="submit" disabled={submitting}
            className="w-full px-4 py-3 rounded-xl text-sm font-bold text-white transition hover:opacity-80"
            style={{ backgroundColor: submitting ? colors.blackLight : colors.green }}>
            {submitting ? t('applySubmitting') : t('applySubmit')}
          </button>
        </form>
      )}
    </div>
  )
}
