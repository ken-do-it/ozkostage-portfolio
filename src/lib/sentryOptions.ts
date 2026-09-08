/**
 * [Sentry 공통 설정]
 *
 * DSN 이 없으면 Sentry 는 초기화되지 않고 아무 일도 하지 않습니다.
 * 그래서 로컬 개발이나 DSN 을 넣기 전 배포에서도 안전합니다.
 *
 * 왜 도입했나: 이 세션에서 영어 로케일의 대시보드가 통째로 크래시한 적이 있는데
 * (`MISSING_MESSAGE: common.close`), 발견한 것은 사용자가 직접 브라우징하다가였습니다.
 * tsc 도 build 도 통과하는 부류라 배포 후 누군가 화면을 열어야만 드러납니다.
 *
 * 한계: Sentry 는 **던져진 예외**를 잡습니다. 이 프로젝트에서 반복된 다른 부류 —
 * RLS 가 0행으로 조용히 실패하거나, 400 응답을 빈 결과로 처리하는 것 — 는
 * 예외가 아니므로 잡히지 않습니다. 그건 코드에서 계속 걸러내야 합니다.
 */
export const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN

export const sentryBaseOptions = {
  dsn: SENTRY_DSN,

  // 무료 티어 이벤트 한도가 있으므로 성능 추적은 낮게 잡는다.
  // 오류를 받는 것이 목적이지 성능 프로파일링이 목적이 아니다.
  tracesSampleRate: 0.1,

  // 프로덕션에서만 보낸다. 로컬 오류까지 올라오면 신호가 묻힌다.
  enabled: process.env.NODE_ENV === 'production' && Boolean(SENTRY_DSN),

  // 이벤트에 사용자 IP·쿠키 등을 자동으로 붙이지 않는다.
  // 연락처 노출을 막아온 것과 같은 이유로, 필요 없는 개인정보는 보내지 않는다.
  sendDefaultPii: false,
}
