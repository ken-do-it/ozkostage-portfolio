/**
 * [next-intl 요청 설정]
 *
 * next-intl이 각 요청에서 어떤 locale과 메시지를 사용할지 결정합니다.
 * - NEXT_LOCALE 쿠키를 읽어 언어를 결정 (기본값: 'ko')
 * - 유효하지 않은 locale은 'ko'로 폴백
 */
import { getRequestConfig } from 'next-intl/server'
import { cookies } from 'next/headers'

const locales = ['ko', 'en'] as const
export type Locale = (typeof locales)[number]

export default getRequestConfig(async () => {
  const cookieStore = await cookies()
  const raw = cookieStore.get('NEXT_LOCALE')?.value ?? 'ko'
  const locale: Locale = locales.includes(raw as Locale) ? (raw as Locale) : 'ko'

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  }
})
