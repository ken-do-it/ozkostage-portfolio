import { colors } from '@/lib/colors'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '수신거부 완료 | OzKoStage' }

export default function UnsubscribedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4"
      style={{ backgroundColor: colors.background }}>
      <div className="text-center max-w-sm">
        <div className="text-5xl mb-6">✅</div>
        <h1 className="text-2xl font-bold mb-3" style={{ color: colors.black }}>
          수신거부 완료
        </h1>
        <p className="text-sm leading-relaxed mb-8" style={{ color: colors.blackLight }}>
          이메일 알림 수신거부가 처리되었습니다.<br />
          알림을 다시 받으려면 대시보드 프로필 설정에서 변경할 수 있습니다.
        </p>
        <Link href="/"
          className="px-6 py-2.5 rounded-lg font-bold text-white transition hover:opacity-80"
          style={{ backgroundColor: colors.green }}>
          홈으로 →
        </Link>
      </div>
    </div>
  )
}
