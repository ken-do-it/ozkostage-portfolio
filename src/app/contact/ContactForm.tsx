'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { colors } from '@/lib/colors'
import { REPORT_CONTACT_TYPE, isInternalPath } from '@/lib/report'

const CONTACT_TYPES = ['버그 신고', '계정 문의', '공연단체 등록 요청', '콘텐츠 신고', '개인정보 삭제 요청', '기타'] as const

const inputBase = 'w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition'

/**
 * 신고로 들어왔을 때 채워둘 본문.
 *
 * 대상 링크는 전체 URL 이어야 관리자가 메일에서 바로 열어볼 수 있다. `window` 대신
 * NEXT_PUBLIC_SITE_URL 을 쓰는 이유는, 서버와 클라이언트가 같은 값을 내야 하고
 * 그래야 effect 없이 useState 초기값으로 계산할 수 있기 때문이다.
 */
function buildReportMessage(kind: string | null, ref: string | null): string {
  if (!ref) return ''
  const label = kind === 'comment' ? '댓글' : '게시글'
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? ''
  return (
    `[신고 대상] ${label}\n${origin}${ref}\n\n` +
    '신고 사유를 적어주세요. (욕설·비방, 허위 정보, 광고·스팸, 개인정보 노출 등)\n'
  )
}

export default function ContactForm() {
  // 커뮤니티의 신고 링크로 들어오면 유형과 본문이 채워진 채 열린다
  const searchParams = useSearchParams()
  const reportKind = searchParams.get('report')
  const reportRef = searchParams.get('ref')
  const isReport = (reportKind === 'post' || reportKind === 'comment') && isInternalPath(reportRef)

  const [type, setType] = useState<string>(isReport ? REPORT_CONTACT_TYPE : CONTACT_TYPES[0])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState(() =>
    buildReportMessage(reportKind, isReport ? reportRef : null))
  const [honeypot, setHoneypot] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const inputStyle = { borderColor: colors.border, color: colors.black, backgroundColor: colors.background }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, type, message, honeypot }),
    })
    const data = await res.json()

    if (!res.ok) {
      setError(data.error ?? '발송 실패')
      setSubmitting(false)
      return
    }

    setSuccess(true)
    setSubmitting(false)
  }

  if (success) {
    return (
      <div className="rounded-2xl border-2 p-8 text-center" style={{ borderColor: colors.green + '66' }}>
        <p className="text-3xl mb-3">✅</p>
        <p className="font-bold text-lg mb-2" style={{ color: colors.black }}>문의가 접수되었습니다!</p>
        <p className="text-sm" style={{ color: colors.blackLight }}>
          영업일 기준 2~3일 이내에 <strong>{email}</strong>로 답변드립니다.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      {/* Honeypot: 봇 방지용 숨김 필드 — 사람은 보이지 않음 */}
      <div style={{ display: 'none' }} aria-hidden="true">
        <input type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={e => setHoneypot(e.target.value)} />
      </div>

      {/* 문의 유형 */}
      <div>
        <label className="block text-sm font-semibold mb-2" style={{ color: colors.black }}>
          문의 유형
        </label>
        <div className="flex flex-wrap gap-2">
          {CONTACT_TYPES.map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className="px-3 py-1.5 rounded-full text-xs font-medium transition border-2"
              style={{
                backgroundColor: type === t ? colors.green : 'transparent',
                color: type === t ? '#fff' : colors.blackLight,
                borderColor: type === t ? colors.green : colors.border,
              }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* 이름 */}
      <div>
        <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>이름</label>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          className={inputBase}
          style={inputStyle}
          onFocus={e => (e.target.style.borderColor = colors.green)}
          onBlur={e => (e.target.style.borderColor = colors.border)}
          placeholder="홍길동"
          maxLength={50}
          required
        />
      </div>

      {/* 이메일 */}
      <div>
        <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>이메일</label>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className={inputBase}
          style={inputStyle}
          onFocus={e => (e.target.style.borderColor = colors.green)}
          onBlur={e => (e.target.style.borderColor = colors.border)}
          placeholder="example@email.com"
          required
        />
        <p className="text-xs mt-1" style={{ color: colors.blackLight }}>답변을 받으실 이메일 주소를 입력해주세요</p>
      </div>

      {/* 문의 내용 */}
      <div>
        <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>문의 내용</label>
        <textarea
          value={message}
          onChange={e => setMessage(e.target.value)}
          rows={7}
          className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition resize-none"
          style={inputStyle}
          onFocus={e => (e.target.style.borderColor = colors.green)}
          onBlur={e => (e.target.style.borderColor = colors.border)}
          placeholder="문의하실 내용을 자세히 적어주세요"
          maxLength={3000}
          required
        />
        <p className="text-xs mt-1 text-right" style={{ color: colors.blackLight }}>{message.length}/3000</p>
      </div>

      {error && (
        <div className="rounded-lg px-4 py-3 border"
          style={{ backgroundColor: colors.red + '11', borderColor: colors.red }}>
          <p className="text-sm" style={{ color: colors.red }}>{error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3 rounded-xl text-sm font-bold text-white transition hover:opacity-80"
        style={{ backgroundColor: submitting ? colors.blackLight : colors.green }}>
        {submitting ? '전송 중...' : '문의 보내기'}
      </button>
    </form>
  )
}
