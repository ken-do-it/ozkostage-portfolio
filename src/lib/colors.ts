export const colors = {
  // 배경 (CSS 변수 — 다크모드 자동 전환)
  background: 'var(--c-bg)',

  // 텍스트 (CSS 변수 — 다크모드 자동 전환)
  black: 'var(--c-black)',
  blackLight: 'var(--c-black-light)',

  // 포인트 색상 (다크모드에서도 동일) — 배경색·아이콘 등에 사용
  red: '#ff3b30',
  blue: '#0071e3',
  green: '#4A9B6F',
  gold: '#ff9f0a',

  // 텍스트 전용 포인트 색상 (CSS 변수 — 라이트모드에서 더 어둡게 자동 전환)
  greenText: 'var(--c-green-text)',
  blueText: 'var(--c-blue-text)',

  // 역할 구분 색상
  staff: '#B07D3A',

  // 상태 색상
  error: '#ff3b30',
  success: '#4A9B6F',
  warning: '#ff9f0a',

  // 테두리 (CSS 변수 — 다크모드 자동 전환)
  border: 'var(--c-border)',
  borderA22: 'var(--c-border-a22)',
  borderA44: 'var(--c-border-a44)',
  borderA66: 'var(--c-border-a66)',
  borderA88: 'var(--c-border-a88)',
  borderFocus: '#0071e3',
} as const
