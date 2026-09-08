'use client'

import { colors } from '@/lib/colors'
import Link from 'next/link'

export default function CommunityError() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center">
      <p className="text-4xl mb-4">💬</p>
      <h1 className="text-xl font-bold mb-2" style={{ color: colors.black }}>
        커뮤니티를 불러올 수 없습니다
      </h1>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        잠시 후 다시 시도해주세요.
      </p>
      <Link href="/community"
        className="px-6 py-2.5 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
        style={{ backgroundColor: colors.green }}>
        다시 시도
      </Link>
    </div>
  )
}
