'use client'

/**
 * [로그인 페이지]
 *
 * 이메일 + 비밀번호로 로그인하는 페이지입니다.
 * - 로그인 성공 시 홈(/)으로 이동
 * - 실패 시 에러 메시지 표시
 * - 'use client': 폼 입력/제출이 필요하여 클라이언트 컴포넌트로 구현
 */
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { buildLoginSchema, extractErrors } from '@/lib/validation'
import { resolveSiteOrigin } from '@/lib/siteUrl'
import { useTranslations } from 'next-intl'
import { useFormValidation } from '@/lib/useFormValidation'

export default function LoginPage() {
  // 폼 입력값 상태
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [loading, setLoading] = useState(false)
  const tv = useTranslations('validation')
  const { fieldErrors, validateNow } = useFormValidation(
    { email, password },
    (v) => {
      const r = buildLoginSchema(tv).safeParse(v)
      return r.success ? {} : extractErrors(r.error)
    },
  )
  const router = useRouter()
  const supabase = createClient()

  // 소셜 로그인 (Google / Kakao)
  const handleSocialLogin = async (provider: 'google' | 'kakao') => {
    // signInWithOAuth 는 기본적으로 location.assign 으로 이동해서 /login 을 히스토리에
    // 남긴다. 그 위에 구글 계정 선택 화면까지 쌓이므로, 로그인 후 뒤로가기를 누르면
    // 계정 선택 → 로그인 페이지 → 메인 순으로 거슬러 올라가게 된다.
    //
    // URL 만 받아서 replace 로 이동하면 /login 항목이 대체되고, 이어지는 리다이렉트
    // 체인도 같은 항목을 덮어써서 결국 목적지 하나만 남는다. 그러면 뒤로가기가
    // 로그인을 시작하기 전 화면으로 바로 돌아간다.
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${resolveSiteOrigin(window.location.origin)}/auth/callback`,
        skipBrowserRedirect: true,
      },
    })

    if (error || !data?.url) {
      setError('로그인을 시작하지 못했습니다. 잠시 후 다시 시도해주세요.')
      return
    }

    window.location.replace(data.url)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // 클라이언트 검증
    if (!validateNow()) return

    setLoading(true)
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      // 보안상 이유로 구체적인 실패 원인(이메일 없음/비번 틀림)은 구분하지 않음
      setError('이메일 또는 비밀번호가 올바르지 않습니다.')
      setLoading(false)
      return
    }

    // auth 계정은 남아 있는데 users 프로필 행이 없는 경우(운영자가 행을 지운 뒤 등).
    // 세션은 실제로 발급되지만 화면은 로그아웃처럼 보여서 "아무 일도 안 일어남"이 된다.
    // 그대로 두면 프로필 없는 세션이 남으므로 로그아웃시키고 사유를 알린다.
    const { data: profile } = await supabase
      .from('users')
      .select('id')
      .eq('id', data.user.id)
      .maybeSingle()

    if (!profile) {
      await supabase.auth.signOut()
      setError('계정 정보를 찾을 수 없습니다. 관리자에게 문의해주세요.')
      setLoading(false)
      return
    }

    // 로그인 상태 유지 여부 저장
    if (rememberMe) {
      localStorage.removeItem('no-remember')
    } else {
      localStorage.setItem('no-remember', '1')
      sessionStorage.setItem('session-active', '1')
    }

    // 로그인 성공 → 홈으로 이동 + 서버 컴포넌트 데이터 갱신.
    // push 가 아니라 replace 인 이유: 로그인한 뒤 뒤로가기를 누르면 이미 로그인된
    // 상태로 로그인 폼이 다시 나온다. 로그인 페이지는 히스토리에 남길 화면이 아니다.
    router.replace('/')
    router.refresh()
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: '#000' }}>
      <div className="max-w-md w-full">

        {/* 로고 */}
        <div className="text-center mb-8">
          <h1 style={{ fontSize: '28px', fontWeight: 600, color: '#f5f5f7', letterSpacing: '-0.02em' }}>
            OzKoStage
          </h1>
          <p className="text-sm mt-1" style={{ color: '#6e6e73' }}>계정에 로그인하세요</p>
        </div>

        {/* 카드 */}
        <div className="rounded-2xl p-8" style={{ backgroundColor: '#ffffff' }}>

          <h2 className="text-xl font-semibold mb-6" style={{ color: '#1d1d1f' }}>로그인</h2>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
                이메일
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border-2 rounded-lg px-4 py-2.5 focus:outline-none transition"
                style={{ borderColor: fieldErrors.email ? colors.red : colors.border, color: '#1d1d1f', backgroundColor: '#ffffff' }}
                onFocus={(e) => e.target.style.borderColor = colors.green}
                onBlur={(e) => e.target.style.borderColor = fieldErrors.email ? colors.red : colors.border}
                placeholder="example@email.com"
              />
              {fieldErrors.email && (
                <p className="text-xs mt-1" style={{ color: colors.red }}>{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
                비밀번호
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border-2 rounded-lg px-4 py-2.5 focus:outline-none transition"
                style={{ borderColor: fieldErrors.password ? colors.red : colors.border, color: '#1d1d1f', backgroundColor: '#ffffff' }}
                onFocus={(e) => e.target.style.borderColor = colors.green}
                onBlur={(e) => e.target.style.borderColor = fieldErrors.password ? colors.red : colors.border}
                placeholder="비밀번호 입력"
              />
              {fieldErrors.password && (
                <p className="text-xs mt-1" style={{ color: colors.red }}>{fieldErrors.password}</p>
              )}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-300 rounded-lg px-4 py-3">
                <p className="text-red-600 text-sm font-medium">{error}</p>
              </div>
            )}

            {/* 로그인 상태 유지 */}
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <div
                onClick={() => setRememberMe(!rememberMe)}
                className="w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition"
                style={{
                  borderColor: rememberMe ? colors.green : colors.border,
                  backgroundColor: rememberMe ? colors.green : 'transparent',
                }}>
                {rememberMe && <span className="text-white text-xs leading-none">✓</span>}
              </div>
              <span className="text-sm" style={{ color: colors.blackLight }}
                onClick={() => setRememberMe(!rememberMe)}>
                로그인 상태 유지
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg font-bold text-white transition hover:opacity-90"
              style={{ backgroundColor: loading ? '#9CA3AF' : colors.green }}
            >
              {loading ? '로그인 중...' : '로그인'}
            </button>

            <div className="text-right">
              <Link href="/forgot-password"
                className="text-xs hover:underline"
                style={{ color: colors.blackLight }}>
                비밀번호를 잊으셨나요?
              </Link>
            </div>
          </form>

          <div className="flex items-center my-5">
            <div className="flex-1 border-t" style={{ borderColor: colors.border }}></div>
            <span className="px-3 text-sm" style={{ color: colors.blackLight }}>또는</span>
            <div className="flex-1 border-t" style={{ borderColor: colors.border }}></div>
          </div>

          {/* 소셜 로그인 버튼 */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => handleSocialLogin('google')}
              className="w-full py-2.5 rounded-lg font-medium border-2 flex items-center justify-center gap-3 hover:opacity-80 transition"
              style={{ color: '#1d1d1f', borderColor: colors.border, backgroundColor: '#ffffff' }}>
              <svg width="20" height="20" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              </svg>
              Google로 계속하기
            </button>

          </div>

          <div className="flex items-center my-5">
            <div className="flex-1 border-t" style={{ borderColor: colors.border }}></div>
          </div>

          <p className="text-center text-sm" style={{ color: colors.blackLight }}>
            계정이 없으신가요?{' '}
            <Link href="/signup" className="font-bold hover:underline"
              style={{ color: colors.green }}>
              회원가입 →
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