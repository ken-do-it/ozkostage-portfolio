'use server'

/**
 * [언어 전환 Server Action]
 *
 * NEXT_LOCALE 쿠키를 설정하여 언어를 전환합니다.
 * Header의 KO/EN 토글 버튼에서 호출됩니다.
 */
import { cookies } from 'next/headers'

export async function setLocale(locale: 'ko' | 'en') {
  const cookieStore = await cookies()
  cookieStore.set('NEXT_LOCALE', locale, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365, // 1년
    httpOnly: true,
  })
}
