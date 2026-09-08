'use client'

/**
 * [공연 찜하기 버튼 컴포넌트]
 *
 * 공연 상세 페이지에서 찜하기/취소 기능을 제공하는 클라이언트 컴포넌트입니다.
 * - 로그인 유저: 찜하기/취소 토글
 * - 비로그인 유저: /login으로 이동
 */
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { colors } from '@/lib/colors'

export default function BookmarkButton({ productionId }: { productionId: string }) {
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [bookmarkId, setBookmarkId] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [toggling, setToggling] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }
      setUserId(user.id)

      const { data: existing } = await supabase
        .from('bookmarks')
        .select('id')
        .eq('user_id', user.id)
        .eq('production_id', productionId)
        .maybeSingle()

      if (existing) {
        setIsBookmarked(true)
        setBookmarkId(existing.id)
      }
      setLoading(false)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productionId])

  const handleToggle = async () => {
    if (!userId) {
      router.push('/login')
      return
    }
    setToggling(true)

    if (isBookmarked && bookmarkId) {
      await supabase.from('bookmarks').delete().eq('id', bookmarkId)
      setIsBookmarked(false)
      setBookmarkId(null)
    } else {
      const { data } = await supabase
        .from('bookmarks')
        .insert({ user_id: userId, production_id: productionId })
        .select('id')
        .single()
      if (data) {
        setIsBookmarked(true)
        setBookmarkId(data.id)
      }
    }
    setToggling(false)
  }

  if (loading) return null

  return (
    <button
      onClick={handleToggle}
      disabled={toggling}
      className="w-full text-center px-6 py-3 rounded-xl text-sm font-bold border-2 transition hover:opacity-80 mt-2"
      style={{
        borderColor: isBookmarked ? colors.gold : colors.border,
        color: isBookmarked ? colors.gold : colors.blackLight,
        backgroundColor: isBookmarked ? colors.gold + '11' : 'transparent',
      }}>
      {toggling ? '...' : isBookmarked ? '🔖 찜 취소' : '🔖 찜하기'}
    </button>
  )
}
