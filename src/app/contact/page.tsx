import { Suspense } from 'react'
import { colors } from '@/lib/colors'
import Link from 'next/link'
import type { Metadata } from 'next'
import ContactForm from './ContactForm'

export const metadata: Metadata = {
  title: '문의하기 | OzKoStage',
  description: 'OzKoStage 관리자에게 문의하세요.',
}

export default function ContactPage() {
  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-2xl mx-auto px-4 py-12">

        <Link href="/" className="inline-flex items-center gap-1 text-sm mb-8 hover:opacity-70 transition"
          style={{ color: colors.green }}>
          ← 홈으로
        </Link>

        <h1 className="text-3xl font-bold mb-2" style={{ color: colors.black }}>
          문의하기
        </h1>
        <p className="text-sm mb-10" style={{ color: colors.blackLight }}>
          서비스 이용 중 궁금한 점이나 불편한 사항을 알려주세요. 영업일 기준 2~3일 이내에 답변드립니다.
        </p>

        {/* 문의 폼 */}
        {/* ContactForm 은 신고 링크의 쿼리를 읽으려고 useSearchParams 를 쓴다.
            정적으로 렌더되는 페이지에서는 Suspense 로 감싸야 빌드가 통과한다. */}
        <div className="rounded-2xl border-2 p-8 mb-8" style={{ borderColor: colors.border }}>
          <Suspense fallback={null}>
            <ContactForm />
          </Suspense>
        </div>

        {/* 자주 묻는 질문 */}
        <div className="rounded-2xl border-2 p-8" style={{ borderColor: colors.border }}>
          <h2 className="text-base font-bold mb-4" style={{ color: colors.black }}>
            자주 묻는 질문
          </h2>
          <div className="space-y-5 text-sm">
            {[
              {
                q: '공연단체 등록은 어떻게 하나요?',
                a: '문의 유형에서 "공연단체 등록 요청"을 선택하여 문의해주시면 관리자 권한을 부여해드립니다.',
              },
              {
                q: '허위 오디션 공고를 발견했어요.',
                a: '"콘텐츠 신고"로 해당 공고의 링크와 상세 내용을 보내주시면 즉시 검토 후 조치합니다.',
              },
              {
                q: '계정을 삭제하고 싶어요.',
                a: '로그인 후 대시보드 → 프로필 → 하단 "회원 탈퇴" 버튼으로 직접 탈퇴하실 수 있습니다.',
              },
              {
                q: '개인정보 삭제를 요청하고 싶어요.',
                a: '"개인정보 삭제 요청"으로 문의해주시면 10일 이내에 처리해드립니다.',
              },
            ].map(({ q, a }) => (
              <div key={q}>
                <p className="font-semibold mb-1" style={{ color: colors.black }}>Q. {q}</p>
                <p style={{ color: colors.blackLight }}>A. {a}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 pt-8 border-t text-xs flex gap-4" style={{ borderColor: colors.border, color: colors.blackLight }}>
          <Link href="/privacy" className="hover:opacity-70 transition underline">개인정보처리방침</Link>
          <Link href="/terms" className="hover:opacity-70 transition underline">이용약관</Link>
        </div>

      </div>
    </div>
  )
}
