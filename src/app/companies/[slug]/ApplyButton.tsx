'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { colors } from '@/lib/colors'
import { useLocale } from 'next-intl'

interface Props {
  companyId: string
  companyName: string
}

export default function ApplyButton({ companyId, companyName }: Props) {
  const locale = useLocale()
  const isKo = locale === 'ko'
  const supabase = createClient()
  const [status, setStatus] = useState<'idle' | 'applied' | 'approved' | 'rejected' | 'ineligible' | 'loading'>('loading')
  const [message, setMessage] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const check = async () => {
      // getUser: 저장된 JWT 를 그대로 믿지 않고 서버에 확인한다 (삭제·차단된 계정 차단)
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setStatus('idle'); return }

      const { data: profile } = await supabase
        .from('users')
        .select('role, company_id')
        .eq('id', user.id)
        .maybeSingle()

      if (!profile) { setStatus('idle'); return }

      // 이미 소속 극단 있거나 관리자면 신청 불가
      if (profile.company_id || profile.role === 'company_admin' || profile.role === 'super_admin') {
        setStatus('ineligible'); return
      }

      // 기존 신청 여부 확인
      const { data: existing } = await supabase
        .from('company_applications')
        .select('status')
        .eq('user_id', user.id)
        .eq('company_id', companyId)
        .maybeSingle()

      if (existing?.status === 'pending') setStatus('applied')
      else if (existing?.status === 'approved') setStatus('approved')
      else if (existing?.status === 'rejected') setStatus('rejected')
      else setStatus('idle')
    }
    check()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSubmit = async () => {
    setSubmitting(true)
    const res = await fetch('/api/company-applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ companyId, message }),
    })
    if (res.ok) {
      setDone(true)
      setStatus('applied')
      setShowForm(false)
    }
    setSubmitting(false)
  }

  if (status === 'loading' || status === 'ineligible') return null

  if (status === 'approved') return (
    <div className="mt-4 px-4 py-2 rounded-lg text-sm font-medium text-center"
      style={{ backgroundColor: colors.green + '22', color: colors.green }}>
      {isKo ? '✅ 이 공연단체의 관리자로 승인되었습니다' : '✅ You have been approved as an administrator for this organization'}
    </div>
  )

  if (status === 'applied' || done) return (
    <div className="mt-4 px-4 py-2 rounded-lg text-sm font-medium text-center"
      style={{ backgroundColor: colors.blue + '22', color: colors.blue }}>
      {isKo ? '⏳ 관리자 신청이 접수되었습니다. 승인을 기다려주세요.' : '⏳ Your administrator application has been submitted and is awaiting approval.'}
    </div>
  )

  if (status === 'rejected') return (
    <div className="mt-4 px-4 py-2 rounded-lg text-sm text-center"
      style={{ backgroundColor: colors.red + '11', color: colors.red }}>
      {isKo ? '❌ 신청이 거절되었습니다. 문의하기에서 관리자에게 문의해주세요.' : '❌ Your application was declined. Please contact the platform administrator.'}
    </div>
  )

  return (
    <div className="mt-4">
      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="w-full py-2.5 rounded-xl text-sm font-bold border-2 transition hover:opacity-80"
          style={{ borderColor: colors.green, color: colors.green }}>
          {isKo ? '🏛️ 이 공연단체 관리자 신청하기' : '🏛️ Apply to manage this organization'}
        </button>
      ) : (
        <div className="rounded-xl border-2 p-4 space-y-3"
          style={{ borderColor: colors.green + '66' }}>
          <p className="text-sm font-semibold" style={{ color: colors.black }}>
            {isKo ? `${companyName} 관리자 신청` : `Apply to manage ${companyName}`}
          </p>
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            rows={3}
            className="w-full border-2 rounded-lg px-3 py-2 text-sm focus:outline-none resize-none"
            style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
            placeholder={isKo ? '간단한 자기소개나 신청 이유를 적어주세요 (선택)' : 'Tell us briefly about yourself and why you are applying (optional)'}
            maxLength={500}
          />
          <div className="flex gap-2">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
              style={{ backgroundColor: submitting ? colors.blackLight : colors.green }}>
              {submitting ? (isKo ? '신청 중...' : 'Submitting...') : (isKo ? '신청하기' : 'Submit')}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg text-sm font-bold border transition hover:opacity-70"
              style={{ borderColor: colors.border, color: colors.blackLight }}>
              {isKo ? '취소' : 'Cancel'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
