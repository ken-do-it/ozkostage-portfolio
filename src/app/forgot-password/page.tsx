'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { colors } from '@/lib/colors'

type Step = 'email' | 'otp'

export default function ForgotPasswordPage() {
  const t = useTranslations('forgotPassword')
  const router = useRouter()
  const supabase = createClient()

  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resendMsg, setResendMsg] = useState('')

  // Step 1: 이메일 입력 → OTP 발송
  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: false }, // 미가입 이메일은 거부
    })

    if (error) {
      setError(t('errorNotFound'))
      setLoading(false)
      return
    }

    setStep('otp')
    setLoading(false)
  }

  // Step 2: OTP 입력 → 인증 후 reset-password로 이동
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: otp.trim(),
      type: 'magiclink',
    })

    if (error) {
      setError(t('errorInvalidCode'))
      setLoading(false)
      return
    }

    // 인증 성공 → 새 비밀번호 입력 페이지로 이동
    router.push('/reset-password')
  }

  // 코드 재전송
  const handleResend = async () => {
    setLoading(true)
    setResendMsg('')
    setError('')

    await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: false },
    })

    setResendMsg(t('resendSuccess'))
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
      style={{ backgroundColor: colors.background }}>
      <div className="max-w-md w-full">

        {/* 로고 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
            style={{ backgroundColor: colors.green }}>
            <span className="text-3xl">🎭</span>
          </div>
          <h1 className="text-2xl font-bold" style={{ color: colors.black }}>OzKoStage</h1>
          <p className="text-sm mt-1" style={{ color: colors.blackLight }}>OzKoStage</p>
        </div>

        <div className="border-2 rounded-2xl p-8" style={{ borderColor: colors.green, backgroundColor: colors.background }}>
          <div className="h-1 rounded-full mb-6" style={{ backgroundColor: colors.gold }} />

          {step === 'email' ? (
            <>
              <h2 className="text-xl font-bold mb-1" style={{ color: colors.black }}>{t('step1Title')}</h2>
              <p className="text-sm mb-6" style={{ color: colors.blackLight }}>{t('step1Desc')}</p>

              <form onSubmit={handleSendCode} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
                    {t('emailLabel')}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder={t('emailPlaceholder')}
                    required
                    className="w-full border-2 rounded-lg px-4 py-2.5 focus:outline-none transition"
                    style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
                    onFocus={e => (e.target.style.borderColor = colors.green)}
                    onBlur={e => (e.target.style.borderColor = colors.border)}
                  />
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-300 rounded-lg px-4 py-3">
                    <p className="text-red-600 text-sm">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || !email.trim()}
                  className="w-full py-3 rounded-lg font-bold text-white transition hover:opacity-90"
                  style={{ backgroundColor: loading ? '#9CA3AF' : colors.green }}>
                  {loading ? t('sending') : t('sendCodeBtn')}
                </button>
              </form>
            </>
          ) : (
            <>
              <h2 className="text-xl font-bold mb-1" style={{ color: colors.black }}>{t('step2Title')}</h2>
              <p className="text-sm mb-6" style={{ color: colors.blackLight }}>
                {t('step2Desc', { email })}
              </p>

              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
                    {t('codeLabel')}
                  </label>
                  <input
                    type="text"
                    value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder={t('codePlaceholder')}
                    required
                    maxLength={6}
                    className="w-full border-2 rounded-lg px-4 py-2.5 text-center text-2xl tracking-[0.5em] font-bold focus:outline-none transition"
                    style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
                    onFocus={e => (e.target.style.borderColor = colors.green)}
                    onBlur={e => (e.target.style.borderColor = colors.border)}
                  />
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-300 rounded-lg px-4 py-3">
                    <p className="text-red-600 text-sm">{error}</p>
                  </div>
                )}
                {resendMsg && (
                  <div className="bg-green-50 border border-green-300 rounded-lg px-4 py-3">
                    <p className="text-green-700 text-sm">{resendMsg}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full py-3 rounded-lg font-bold text-white transition hover:opacity-90"
                  style={{ backgroundColor: loading ? '#9CA3AF' : colors.green }}>
                  {loading ? t('verifying') : t('verifyBtn')}
                </button>
              </form>

              {/* 재전송 + 이메일 다시 입력 */}
              <div className="flex items-center justify-between mt-4">
                <button
                  onClick={() => { setStep('email'); setOtp(''); setError(''); setResendMsg('') }}
                  className="text-sm hover:opacity-70 transition"
                  style={{ color: colors.blackLight }}>
                  {t('backToEmail')}
                </button>
                <button
                  onClick={handleResend}
                  disabled={loading}
                  className="text-sm font-medium hover:opacity-70 transition"
                  style={{ color: colors.green }}>
                  {loading ? t('resending') : t('resendBtn')}
                </button>
              </div>
            </>
          )}

          {/* 로그인으로 돌아가기 */}
          <div className="mt-6 pt-4 border-t text-center" style={{ borderColor: colors.border }}>
            <Link href="/login"
              className="text-sm hover:opacity-70 transition"
              style={{ color: colors.blackLight }}>
              {t('backToLogin')}
            </Link>
          </div>
        </div>

        {/* 하단 포인트 */}
        <div className="flex justify-center mt-4 space-x-1">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.gold }} />
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.green }} />
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.gold }} />
        </div>
      </div>
    </div>
  )
}
