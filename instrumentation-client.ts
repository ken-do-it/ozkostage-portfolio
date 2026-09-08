/**
 * 브라우저에서 실행되는 Sentry 초기화.
 * Next.js 가 클라이언트 번들에 자동으로 포함합니다.
 */
import * as Sentry from '@sentry/nextjs'
import { SENTRY_DSN, sentryBaseOptions } from '@/lib/sentryOptions'

if (SENTRY_DSN) {
  Sentry.init(sentryBaseOptions)
}

// 라우터 이동을 추적해 오류에 어느 화면에서 났는지 담기게 한다
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart
