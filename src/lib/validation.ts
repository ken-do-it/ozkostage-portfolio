/**
 * [공통 Zod 검증 스키마]
 *
 * 폼 제출 전 클라이언트 검증에 사용합니다.
 * safeParse()로 오류를 잡아 fieldErrors 상태에 반영합니다.
 *
 * ── 왜 전부 팩토리인가 ─────────────────────────────
 * 검증 문구는 **사용자가 실수했을 때 읽는 글**이라 화면 언어를 따라야 합니다.
 * 그런데 Zod 스키마를 모듈 최상단 상수로 두면 메시지가 그 시점에 고정되고,
 * 번역 함수는 컴포넌트 안에서만 얻을 수 있습니다. 그래서 스키마를 전부
 * 함수로 바꾸고 번역기를 인자로 받습니다.
 *
 *   const tv = useTranslations('validation')
 *   buildLoginSchema(tv).safeParse({ email, password })
 *
 * 라벨을 끼워넣는 대신 필드마다 키를 따로 둔 이유: 한국어는 조사가 앞 글자에
 * 따라 달라져(`마감일은` / `시작일은`) 라벨 치환으로는 자연스러운 문장이 안 됩니다.
 */
import { z } from 'zod'

/** `useTranslations('validation')` 이 돌려주는 함수와 호환되는 최소 형태 */
export type Translator = (key: string) => string

// ─── 공통 필드 ──────────────────────────────────
const today = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

/** 오늘 이후 날짜인지 검사 (빈 문자열 허용) */
const futureDate = (message: string) =>
  z.string().optional().refine((d) => !d || new Date(d) >= today(), { message })

// ─── 로그인 ──────────────────────────────────
export function buildLoginSchema(t: Translator) {
  return z.object({
    email: z.string().min(1, t('emailRequired')).email(t('emailInvalid')),
    password: z.string().min(1, t('passwordRequired')),
  })
}

export type LoginFields = z.infer<ReturnType<typeof buildLoginSchema>>

// ─── 회원가입 ──────────────────────────────────
export function buildSignupSchema(t: Translator) {
  return z
    .object({
      name: z.string().min(2, t('nameMin')),
      email: z.string().min(1, t('emailRequired')).email(t('emailInvalid')),
      // Supabase Auth 의 최소 길이 설정과 같은 값을 유지할 것 (현재 8자).
      // 여기가 더 느슨하면 폼은 통과하고 서버에서 거부당한다.
      password: z.string().min(8, t('passwordMin')),
      passwordConfirm: z.string().min(1, t('passwordConfirmRequired')),
    })
    .refine((d) => d.password === d.passwordConfirm, {
      message: t('passwordMismatch'),
      path: ['passwordConfirm'],
    })
}

export type SignupFields = z.infer<ReturnType<typeof buildSignupSchema>>

// ─── 오디션 등록/수정 ────────────────────────
/**
 * 공연과 같은 이유로 미래 날짜 요구는 **등록할 때만** 켭니다.
 * (지난 오디션 공고를 수정하는 것은 정상적인 작업입니다.)
 */
export function buildAuditionSchema(t: Translator, { requireFutureDates = true } = {}) {
  const deadlineField = requireFutureDates
    ? futureDate(t('deadlineFuture'))
    : z.string().optional()
  const auditionDateField = requireFutureDates
    ? futureDate(t('auditionDateFuture'))
    : z.string().optional()

  return z
    .object({
      title: z.string().min(2, t('titleMin')),
      description: z.string().min(10, t('descriptionMin')),
      deadline: deadlineField,
      auditionDate: auditionDateField,
    })
    .refine(
      (d) => {
        if (!d.deadline || !d.auditionDate) return true
        return new Date(d.auditionDate) >= new Date(d.deadline)
      },
      { message: t('auditionAfterDeadline'), path: ['auditionDate'] }
    )
}

export type AuditionFields = z.infer<ReturnType<typeof buildAuditionSchema>>

// ─── 공연 등록/수정 ──────────────────────────
/**
 * `requireFutureDates` 는 **등록할 때만** 켭니다. 이미 지난 공연을 수정하는 것은
 * 정상적인 작업인데, 시작일이 오늘 이후여야 한다고 막으면 저장이 조용히 실패합니다.
 */
export function buildProductionSchema(t: Translator, { requireFutureDates = true } = {}) {
  const startField = requireFutureDates
    ? futureDate(t('startDateFuture'))
    : z.string().optional()
  const earlyBirdField = requireFutureDates
    ? futureDate(t('earlyBirdFuture'))
    : z.string().optional()

  return z
    .object({
      title: z.string().min(2, t('productionTitleMin')),
      slug: z.string().min(2, t('slugMin')).regex(/^[a-z0-9-]+$/, t('slugFormat')),
      startDate: startField,
      endDate: z.string().optional(),
      earlyBirdDeadline: earlyBirdField,
    })
    .refine(
      (d) => {
        if (!d.startDate || !d.endDate) return true
        return new Date(d.endDate) >= new Date(d.startDate)
      },
      { message: t('endAfterStart'), path: ['endDate'] }
    )
    .refine(
      (d) => {
        if (!d.earlyBirdDeadline || !d.startDate) return true
        return new Date(d.earlyBirdDeadline) <= new Date(d.startDate)
      },
      { message: t('earlyBirdBeforeStart'), path: ['earlyBirdDeadline'] }
    )
}

export type ProductionFields = z.infer<ReturnType<typeof buildProductionSchema>>

// ─── 이벤트 등록/수정 ──────────────────────────
export function buildEventSchema(t: Translator) {
  return z.object({
    title: z.string().min(2, t('titleMin')),
    eventDate: z.string().min(1, t('eventDateRequired')),
  })
}

export type EventFields = z.infer<ReturnType<typeof buildEventSchema>>

// ─── 헬퍼: flatFieldErrors 추출 ──────────────
export function extractErrors(error: z.ZodError): Record<string, string> {
  const flat = error.flatten().fieldErrors as Record<string, string[] | undefined>
  return Object.fromEntries(
    Object.entries(flat).map(([k, v]) => [k, (v ?? [])[0] ?? ''])
  )
}
