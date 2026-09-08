'use client'

/**
 * [폼 검증 상태]
 *
 * 언제 오류를 보여줄지에 대한 규칙을 한 곳에 모읍니다.
 *
 *   - **첫 제출 전에는 아무 말도 하지 않는다.** 칸을 벗어날 때마다 지적하면,
 *     탭으로 훑어보거나 나중에 채우려고 건너뛴 사람에게 아직 하지도 않은 실수를
 *     지적하게 됩니다.
 *   - **한 번 제출한 뒤부터는 값이 바뀔 때마다 다시 검사한다.** 이미 검사를
 *     요청한 사용자이므로 잔소리가 아니고, 무엇보다 **고쳤는데도 빨간 오류가
 *     남아 있는 상황**이 사라집니다. (그게 실제로 헷갈리던 부분입니다.)
 *
 * 사용:
 *   const { fieldErrors, validateNow } = useFormValidation(
 *     { name, email },
 *     (v) => {
 *       const r = buildSignupSchema(tv).safeParse(v)
 *       return r.success ? {} : extractErrors(r.error)
 *     },
 *   )
 *   // 제출 핸들러에서
 *   if (!validateNow()) { setError(tCommon('validationFailed')); return }
 */
import { useEffect, useRef, useState } from 'react'

export function useFormValidation<T extends object>(
  values: T,
  validate: (values: T) => Record<string, string>,
) {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const attempted = useRef(false)

  // values 는 매 렌더 새 객체라 그대로 의존성에 넣으면 무한 루프가 된다.
  // 내용이 바뀔 때만 반응하도록 직렬화한 값을 쓴다 (필드 몇 개짜리 폼이라 충분하다).
  const snapshot = JSON.stringify(values)

  useEffect(() => {
    if (!attempted.current) return
    setFieldErrors(validate(values))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapshot])

  /** 제출 시 호출. 통과하면 true */
  const validateNow = () => {
    attempted.current = true
    const errors = validate(values)
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  /** 저장 성공 후 폼을 비울 때처럼, 상태를 처음으로 되돌린다 */
  const resetErrors = () => {
    attempted.current = false
    setFieldErrors({})
  }

  return { fieldErrors, validateNow, resetErrors }
}
