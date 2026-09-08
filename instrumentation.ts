/**
 * 서버·엣지 런타임의 Sentry 초기화.
 * Next.js 가 서버 시작 시 한 번 호출합니다.
 */
import * as Sentry from '@sentry/nextjs'
import { SENTRY_DSN, sentryBaseOptions } from '@/lib/sentryOptions'

export async function register() {
  if (!SENTRY_DSN) return

  if (process.env.NEXT_RUNTIME === 'nodejs' || process.env.NEXT_RUNTIME === 'edge') {
    Sentry.init(sentryBaseOptions)
  }
}

/** 서버 컴포넌트/라우트에서 발생한 오류를 Sentry 로 보낸다 */
export const onRequestError = Sentry.captureRequestError
