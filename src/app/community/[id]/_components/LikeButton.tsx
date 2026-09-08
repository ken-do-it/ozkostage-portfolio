'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'

interface Props {
  postId: string
  initialCount: number
  initialLikeId: string | null
  currentUserId: string | null
}

export default function LikeButton({ postId, initialCount, initialLikeId, currentUserId }: Props) {
  const t = useTranslations('community')
  const router = useRouter()
  const supabase = createClient()
  const [count, setCount] = useState(initialCount)
  const [likeId, setLikeId] = useState<string | null>(initialLikeId)
  const [loading, setLoading] = useState(false)

  const liked = likeId !== null

  const handleToggle = async () => {
    if (!currentUserId) {
      router.push('/login')
      return
    }
    if (loading) return
    setLoading(true)

    if (liked) {
      await supabase.from('post_likes').delete().eq('id', likeId!)
      setLikeId(null)
      setCount(c => c - 1)
    } else {
      const { data } = await supabase
        .from('post_likes')
        .insert({ post_id: postId, user_id: currentUserId })
        .select('id')
        .single()
      if (data) {
        setLikeId(data.id)
        setCount(c => c + 1)
      }
    }
    setLoading(false)
  }

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border-2 transition hover:opacity-80"
      style={{
        backgroundColor: liked ? colors.red + '15' : 'transparent',
        borderColor: liked ? colors.red : colors.border,
        color: liked ? colors.red : colors.blackLight,
      }}>
      <span>{liked ? '❤️' : '🤍'}</span>
      <span>{liked ? t('likedBtn') : t('likeBtn')}</span>
      <span className="font-bold">{count}</span>
    </button>
  )
}
