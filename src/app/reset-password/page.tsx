'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { colors } from '@/lib/colors'

export default function ResetPasswordPage() {
  const t = useTranslations('resetPassword')
  const supabase = createClient()

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (newPassword.length < 8) {
      setError(t('errorTooShort'))
      return
    }
    if (newPassword !== confirmPassword) {
      setError(t('errorMismatch'))
      return
    }

    setLoading(true)

    const { error } = await supabase.auth.updateUser({ password: newPassword })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    setSuccess(true)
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

          {success ? (
            // 성공 화면
            <div className="text-center py-4">
              <div className="text-5xl mb-4">✅</div>
              <h2 className="text-xl font-bold mb-2" style={{ color: colors.black }}>{t('successTitle')}</h2>
              <p className="text-sm mb-6" style={{ color: colors.blackLight }}>{t('successDesc')}</p>
              <Link
                href="/login"
                className="inline-block w-full py-3 rounded-lg font-bold text-white text-center transition hover:opacity-90"
                style={{ backgroundColor: colors.green }}>
                {t('goToLogin')}
              </Link>
            </div>
          ) : (
            <>
              <h2 className="text-xl font-bold mb-1" style={{ color: colors.black }}>{t('title')}</h2>
              <p className="text-sm mb-6" style={{ color: colors.blackLight }}>{t('desc')}</p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
                    {t('newPasswordLabel')}
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    placeholder={t('newPasswordPlaceholder')}
                    required
                    className="w-full border-2 rounded-lg px-4 py-2.5 focus:outline-none transition"
                    style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
                    onFocus={e => (e.target.style.borderColor = colors.green)}
                    onBlur={e => (e.target.style.borderColor = colors.border)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
                    {t('confirmPasswordLabel')}
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder={t('confirmPasswordPlaceholder')}
                    required
                    className="w-full border-2 rounded-lg px-4 py-2.5 focus:outline-none transition"
                    style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
                    onFocus={e => (e.target.style.borderColor = colors.green)}
                    onBlur={e => (e.target.style.borderColor = colors.border)}
                  />
                </div>

                {/* 비밀번호 일치 여부 실시간 표시 */}
                {confirmPassword && (
                  <p className={`text-xs ${newPassword === confirmPassword ? 'text-green-600' : 'text-red-500'}`}>
                    {newPassword === confirmPassword ? '✓ 비밀번호가 일치합니다' : '✗ 비밀번호가 일치하지 않습니다'}
                  </p>
                )}

                {error && (
                  <div className="bg-red-50 border border-red-300 rounded-lg px-4 py-3">
                    <p className="text-red-600 text-sm">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-lg font-bold text-white transition hover:opacity-90"
                  style={{ backgroundColor: loading ? '#9CA3AF' : colors.green }}>
                  {loading ? t('submitting') : t('submitBtn')}
                </button>
              </form>
            </>
          )}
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
