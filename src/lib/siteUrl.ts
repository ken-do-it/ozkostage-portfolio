/**
 * [리다이렉트 기준 origin]
 *
 * 프로덕션은 NEXT_PUBLIC_SITE_URL 로 도메인을 고정합니다. Vercel 프리뷰 URL이나
 * www/apex 차이로 origin 이 흔들리면 OAuth 리다이렉트가 어긋나기 때문입니다 (c13b45b).
 *
 * 다만 로컬에서는 실제 origin 을 써야 합니다. OAuth 는 PKCE code_verifier 를
 * **로그인을 시작한 origin** 에 저장하므로, localhost 에서 시작한 로그인을 고정
 * 도메인으로 돌려보내면 프로덕션에서 코드 교환이 실패하고 로그인되지 않은 채
 * ozkostage.com 으로 튕깁니다.
 */
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])

export function resolveSiteOrigin(currentOrigin: string): string {
  let hostname: string
  try {
    hostname = new URL(currentOrigin).hostname
  } catch {
    return process.env.NEXT_PUBLIC_SITE_URL ?? currentOrigin
  }

  if (LOCAL_HOSTS.has(hostname)) return currentOrigin

  return process.env.NEXT_PUBLIC_SITE_URL ?? currentOrigin
}
