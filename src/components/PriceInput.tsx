'use client'

import { colors } from '@/lib/colors'

interface Props {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  style?: React.CSSProperties
  /** 포커스 시 테두리 색 (기본: green) */
  focusColor?: string
}

/**
 * 금액 입력 컴포넌트
 * - 숫자 입력 시 "AU$" 접두사 표시
 * - 0 입력 시 "무료 (Free)" 뱃지 표시
 * - 빈 값이면 아무것도 표시하지 않음
 */
export default function PriceInput({
  value,
  onChange,
  placeholder = '0',
  className,
  style,
  focusColor = colors.green,
}: Props) {
  const hasValue = value !== ''
  const isFree = value === '0'

  return (
    <div>
      <div className="relative">
        {/* AU$ 접두사 */}
        <span
          className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold pointer-events-none select-none"
          style={{ color: hasValue ? colors.greenText : colors.blackLight }}>
          AU$
        </span>
        <input
          type="number"
          min="0"
          step="1"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={className}
          style={{ ...style, paddingLeft: '52px' }}
          placeholder={placeholder}
          onFocus={(e) => (e.target.style.borderColor = focusColor)}
          onBlur={(e) => (e.target.style.borderColor = (style?.borderColor as string) ?? colors.border)}
        />
      </div>

      {/* 입력값 미리보기 */}
      {hasValue && (
        <p className="text-xs mt-1.5 font-semibold"
          style={{ color: isFree ? colors.green : colors.blackLight }}>
          {isFree
            ? '무료 (Free)'
            : `AU$ ${Number(value).toLocaleString()}`}
        </p>
      )}
    </div>
  )
}
