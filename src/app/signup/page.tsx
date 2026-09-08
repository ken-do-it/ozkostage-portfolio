'use client'

/**
 * [회원가입 페이지]
 *
 * 이름 + 이메일 + 비밀번호로 새 계정을 만드는 페이지입니다.
 * - 가입 성공 시 홈(/)으로 이동 (자동 로그인)
 * - 이미 가입된 이메일이면 안내 메시지 표시
 * - 비밀번호는 최소 8자리 이상 필요 (Supabase Auth 설정과 동일하게 유지할 것)
 * - Supabase auth.signUp() 호출 시 options.data.name을 넘기면
 *   Supabase의 트리거가 자동으로 users 테이블에 이름을 저장합니다
 */
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'
import { useFormValidation } from '@/lib/useFormValidation'
import { resolveSiteOrigin } from '@/lib/siteUrl'
import { buildSignupSchema, extractErrors } from '@/lib/validation'

export default function SignupPage() {
  // 폼 입력값 상태
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [name, setName] = useState('')
  // 에러 메시지 (가입 실패 시 표시)
  const [error, setError] = useState('')
  // 가입 요청 중 로딩 상태
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [loading, setLoading] = useState(false)
  const t = useTranslations('auth')
  const tCommon = useTranslations('common')
  const tv = useTranslations('validation')
  const { fieldErrors, validateNow } = useFormValidation(
    { name, email, password, passwordConfirm },
    (v) => {
      const r = buildSignupSchema(tv).safeParse(v)
      return r.success ? {} : extractErrors(r.error)
    },
  )
  const router = useRouter()
  const supabase = createClient()

  const handleGoogleLogin = async () => {
    // 로그인 페이지와 같은 이유로 replace 로 이동한다. 기본 동작은 /signup 을
    // 히스토리에 남겨서, 가입 후 뒤로가기가 구글 계정 선택 화면으로 돌아간다.
    const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${resolveSiteOrigin(window.location.origin)}/auth/callback`,
        skipBrowserRedirect: true,
      },
    })

    if (oauthError || !data?.url) {
      setError(t('signupOauthStartFailed'))
      return
    }

    window.location.replace(data.url)
  }

  // 폼 제출 시 Supabase 회원가입 처리
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // 검증 규칙은 signupSchema 한 곳에만 둔다. 여기에 규칙을 다시 적으면
    // 나중에 한쪽만 고쳐져 서로 어긋난다 (비밀번호 길이가 실제로 그랬다).
    if (!validateNow()) return

    setLoading(true)

    // Supabase에 계정 생성 요청 (name은 메타데이터로 전달)
    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, email_notifications: emailNotifications }
      }
    })

    if (signUpError) {
      // 이미 가입된 이메일인지 판별하여 적절한 안내 메시지 표시
      if (signUpError.message.includes('already registered')) {
        setError(t('emailAlreadyRegistered'))
      } else {
        setError(`${t('signupErrorPrefix')}: ${signUpError.message}`)
      }
      setLoading(false)
      return
    }

    // 가입 성공 → 홈으로 이동 + 서버 컴포넌트 데이터 갱신.
    // replace 인 이유는 로그인 페이지와 같다 — 가입 폼은 히스토리에 남길 화면이 아니다.
    router.replace('/')
    router.refresh()
  }

  // 확인란은 입력 중에도 불일치를 알려준다. 제출 후에는 스키마가 낸 오류를 쓴다.
  // 규칙 자체는 signupSchema 에만 있고, 여기 있는 건 표시용이다.
  const confirmError =
    fieldErrors.passwordConfirm ||
    (passwordConfirm && password !== passwordConfirm ? t('passwordMismatch') : '')

  return (
    // 배경색과 전체 레이아웃 설정
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ backgroundColor: '#000' }}>
      <div className="max-w-md w-full">

        {/* 로고 */}
        <div className="text-center mb-8">
          <h1 style={{ fontSize: '28px', fontWeight: 600, color: '#f5f5f7', letterSpacing: '-0.02em' }}>
            OzKoStage
          </h1>
          <p className="text-sm mt-1" style={{ color: '#6e6e73' }}>{t('signupTagline')}</p>
        </div>

        {/* 카드 */}
        <div className="rounded-2xl p-8" style={{ backgroundColor: '#ffffff' }}>

          <h2 className="text-xl font-bold mb-6" style={{ color: colors.black }}>{t('signupHeading')}</h2>

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>{t('nameLabel')}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border-2 rounded-lg px-4 py-2.5 focus:outline-none transition"
                style={{ borderColor: fieldErrors.name ? colors.red : colors.border, color: '#1d1d1f', backgroundColor: '#ffffff' }}
                onFocus={(e) => e.target.style.borderColor = colors.green}
                onBlur={(e) => e.target.style.borderColor = fieldErrors.name ? colors.red : colors.border}
                placeholder={t('namePlaceholder')}
                required
              />
              {fieldErrors.name && <p className="text-xs mt-1" style={{ color: colors.red }}>{fieldErrors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>{t('emailLabel')}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border-2 rounded-lg px-4 py-2.5 focus:outline-none transition"
                style={{ borderColor: fieldErrors.email ? colors.red : colors.border, color: '#1d1d1f', backgroundColor: '#ffffff' }}
                onFocus={(e) => e.target.style.borderColor = colors.green}
                onBlur={(e) => e.target.style.borderColor = fieldErrors.email ? colors.red : colors.border}
                placeholder="example@email.com"
                required
              />
              {fieldErrors.email && <p className="text-xs mt-1" style={{ color: colors.red }}>{fieldErrors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>{t('passwordLabel')}</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border-2 rounded-lg px-4 py-2.5 focus:outline-none transition"
                style={{ borderColor: fieldErrors.password ? colors.red : colors.border, color: '#1d1d1f', backgroundColor: '#ffffff' }}
                onFocus={(e) => e.target.style.borderColor = colors.green}
                onBlur={(e) => e.target.style.borderColor = fieldErrors.password ? colors.red : colors.border}
                placeholder={t('passwordPlaceholder')}
                minLength={8}
                required
              />
              {fieldErrors.password && <p className="text-xs mt-1" style={{ color: colors.red }}>{fieldErrors.password}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>{t('passwordConfirmLabel')}</label>
              <input
                type="password"
                value={passwordConfirm}
                onChange={(e) => setPasswordConfirm(e.target.value)}
                className="w-full border-2 rounded-lg px-4 py-2.5 focus:outline-none transition"
                style={{
                  borderColor: confirmError ? colors.red : colors.border,
                  color: '#1d1d1f',
                  backgroundColor: '#ffffff',
                }}
                onFocus={(e) => e.target.style.borderColor = colors.green}
                onBlur={(e) => {
                  e.target.style.borderColor = confirmError ? colors.red : colors.border
                }}
                placeholder={t('passwordConfirmPlaceholder')}
                required
              />
              {confirmError && (
                <p className="text-xs mt-1" style={{ color: colors.red }}>{confirmError}</p>
              )}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-300 rounded-lg px-4 py-3">
                <p className="text-red-600 text-sm font-medium">{error}</p>
              </div>
            )}

            {/* 이메일 알림 수신 동의 */}
            <label className="flex items-start gap-2 cursor-pointer select-none">
              <div
                onClick={() => setEmailNotifications(!emailNotifications)}
                className="w-4 h-4 mt-0.5 rounded border-2 flex items-center justify-center flex-shrink-0 transition"
                style={{
                  borderColor: emailNotifications ? colors.green : colors.border,
                  backgroundColor: emailNotifications ? colors.green : 'transparent',
                }}>
                {emailNotifications && <span className="text-white text-xs leading-none">✓</span>}
              </div>
              <span className="text-xs leading-relaxed" style={{ color: colors.blackLight }}
                onClick={() => setEmailNotifications(!emailNotifications)}>
                {t('notifyConsent')} <span style={{ color: colors.blackLight }}>{tCommon('optional')}</span>
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg font-bold text-white transition hover:opacity-90"
              style={{ backgroundColor: loading ? '#9CA3AF' : colors.green }}
            >
              {loading ? t('signingUp') : t('signupHeading')}
            </button>
          </form>

          <div className="flex items-center my-5">
            <div className="flex-1 border-t" style={{ borderColor: colors.border }}></div>
            <span className="px-3 text-sm" style={{ color: colors.blackLight }}>{t('orDivider')}</span>
            <div className="flex-1 border-t" style={{ borderColor: colors.border }}></div>
          </div>

          {/* Google 소셜 가입 */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full py-2.5 rounded-lg font-medium border-2 flex items-center justify-center gap-3 hover:opacity-80 transition mb-5"
            style={{ color: '#1d1d1f', borderColor: colors.border, backgroundColor: '#ffffff' }}>
            <svg width="20" height="20" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>
            {t('googleSignup')}
          </button>

          <p className="text-center text-sm" style={{ color: colors.blackLight }}>
            {t('haveAccount')}{' '}
            <Link href="/login" className="font-bold hover:underline"
              style={{ color: colors.green }}>
              {t('goToLogin')}
            </Link>
          </p>
        </div>

        {/* 하단 노란 포인트 */}
        <div className="flex justify-center mt-4 space-x-1">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.gold }}></div>
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.green }}></div>
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.gold }}></div>
        </div>

      </div>
    </div>
  )
}