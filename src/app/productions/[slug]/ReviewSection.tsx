'use client'

/**
 * [공연 리뷰 섹션 컴포넌트]
 *
 * 공연 상세 페이지 하단에 표시되는 리뷰 섹션입니다.
 * - 기존 리뷰 목록 표시 (별점, 내용, 작성자)
 * - 로그인 유저: 리뷰 작성 폼 표시 (1~5점 별점 + 텍스트)
 * - 이미 리뷰를 작성한 경우: 수정/삭제 가능
 * - 비로그인: 로그인 유도
 * - 'use client': 리뷰 작성/수정/삭제가 클라이언트에서 동작
 */
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { useLocale } from 'next-intl'
import { formatDate } from '@/lib/date'
import { useTranslations } from 'next-intl'

interface Review {
  id: string
  rating: number
  content: string | null
  is_spoiler: boolean
  created_at: string
  users: { id: string; name: string } | null
}

export default function ReviewSection({ productionId }: { productionId: string }) {
  const tr = useTranslations('reviews')
  const [reviews, setReviews] = useState<Review[]>([])
  const [userId, setUserId] = useState<string | null>(null)
  const [myReview, setMyReview] = useState<Review | null>(null)
  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const [content, setContent] = useState('')
  const [isSpoiler, setIsSpoiler] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const locale = useLocale()
  const fetchReviews = async () => {
    const { data } = await supabase
      .from('reviews')
      .select(`
        id, rating, content, is_spoiler, created_at,
        users ( id, name )
      `)
      .eq('production_id', productionId)
      .eq('is_deleted', false)
      .order('created_at', { ascending: false })

    if (data) setReviews(data as unknown as Review[])
  }

  useEffect(() => {
    const init = async () => {
      await fetchReviews()

      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUserId(user.id)
        const { data: existing } = await supabase
          .from('reviews')
          .select(`id, rating, content, is_spoiler, created_at, users ( id, name )`)
          .eq('production_id', productionId)
          .eq('user_id', user.id)
          .eq('is_deleted', false)
          .maybeSingle()

        if (existing) {
          setMyReview(existing as unknown as Review)
          setRating(existing.rating)
          setContent(existing.content || '')
          setIsSpoiler(existing.is_spoiler ?? false)
        }
      }
      setLoading(false)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productionId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) return
    setSubmitting(true)
    setError('')

    if (myReview) {
      // 수정
      const { error: updateError } = await supabase
        .from('reviews')
        .update({
          rating,
          content: content.trim() || null,
          is_spoiler: isSpoiler,
          updated_at: new Date().toISOString(),
        })
        .eq('id', myReview.id)

      if (updateError) { setError(tr('saveFailed', { message: updateError.message })); setSubmitting(false); return }
    } else {
      // 등록
      const { error: insertError } = await supabase
        .from('reviews')
        .insert({
          production_id: productionId,
          user_id: userId,
          rating,
          content: content.trim() || null,
          is_spoiler: isSpoiler,
        })

      if (insertError) { setError(tr('saveFailed', { message: insertError.message })); setSubmitting(false); return }
    }

    await fetchReviews()

    // 내 리뷰 재조회
    const { data: updated } = await supabase
      .from('reviews')
      .select(`id, rating, content, is_spoiler, created_at, users ( id, name )`)
      .eq('production_id', productionId)
      .eq('user_id', userId)
      .eq('is_deleted', false)
      .single()

    if (updated) setMyReview(updated as unknown as Review)
    setIsEditing(false)
    setSubmitting(false)
  }

  const handleDelete = async () => {
    if (!myReview || !confirm(tr('deleteConfirm'))) return
    await supabase.from('reviews').update({ is_deleted: true }).eq('id', myReview.id)
    setMyReview(null)
    setContent('')
    setRating(5)
    setIsSpoiler(false)
    await fetchReviews()
  }

  const renderStars = (r: number, interactive = false) => (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type={interactive ? 'button' : 'button'}
          onClick={interactive ? () => setRating(star) : undefined}
          onMouseEnter={interactive ? () => setHoverRating(star) : undefined}
          onMouseLeave={interactive ? () => setHoverRating(0) : undefined}
          className={interactive ? 'cursor-pointer' : 'cursor-default'}
          style={{ background: 'none', border: 'none', padding: '0' }}>
          <span style={{
            color: star <= (interactive ? (hoverRating || rating) : r) ? colors.gold : colors.border,
            fontSize: interactive ? '1.5rem' : '1rem',
          }}>
            ★
          </span>
        </button>
      ))}
    </div>
  )

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null

  if (loading) return null

  return (
    <section>
      <div className="flex items-center gap-4 mb-6">
        <h2 className="text-xl font-bold" style={{ color: colors.black }}>
          {tr('heading')} {reviews.length > 0 && `(${reviews.length})`}
        </h2>
        {avgRating && (
          <div className="flex items-center gap-1">
            <span style={{ color: colors.gold, fontSize: '1.2rem' }}>★</span>
            <span className="font-bold text-lg" style={{ color: colors.black }}>{avgRating}</span>
            <span className="text-sm" style={{ color: colors.blackLight }}>/ 5</span>
          </div>
        )}
      </div>

      {/* 리뷰 작성 / 수정 폼 */}
      {userId ? (
        <div className="mb-8 rounded-xl border-2 p-5"
          style={{ borderColor: colors.border }}>
          {myReview && !isEditing ? (
            // 내 리뷰 보기
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {renderStars(myReview.rating)}
                  <span className="text-xs" style={{ color: colors.blackLight }}>{tr('myReview')}</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setIsEditing(true)}
                    className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70"
                    style={{ color: colors.blue, borderColor: colors.blue }}>
                    {tr('edit')}
                  </button>
                  <button onClick={handleDelete}
                    className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70"
                    style={{ color: colors.red, borderColor: colors.red + '66' }}>
                    {tr('delete')}
                  </button>
                </div>
              </div>
              {myReview.is_spoiler && (
                <span className="text-xs px-2 py-0.5 rounded-full mb-2 inline-block"
                  style={{ backgroundColor: colors.red + '22', color: colors.red }}>
                  {tr('spoiler')}
                </span>
              )}
              {myReview.content && (
                <p className="text-sm" style={{ color: colors.blackLight }}>{myReview.content}</p>
              )}
            </div>
          ) : (
            // 리뷰 작성/수정 폼
            <form onSubmit={handleSubmit}>
              <p className="text-sm font-semibold mb-3" style={{ color: colors.black }}>
                {myReview ? tr('editTitle') : tr('writeTitle')}
              </p>

              {/* 별점 */}
              <div className="mb-3">
                {renderStars(rating, true)}
              </div>

              {/* 내용 */}
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
                className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition resize-none mb-3"
                style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
                onFocus={(e) => e.target.style.borderColor = colors.green}
                onBlur={(e) => e.target.style.borderColor = colors.border}
                placeholder={tr('contentPlaceholder')} />

              {/* 스포일러 체크 */}
              <label className="flex items-center gap-2 mb-3 cursor-pointer">
                <input type="checkbox" checked={isSpoiler} onChange={(e) => setIsSpoiler(e.target.checked)}
                  className="rounded" />
                <span className="text-sm" style={{ color: colors.blackLight }}>{tr('spoiler')}</span>
              </label>

              {error && <p className="text-xs mb-2" style={{ color: colors.red }}>{error}</p>}

              <div className="flex gap-2">
                <button type="submit" disabled={submitting}
                  className="px-4 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
                  style={{ backgroundColor: submitting ? colors.blackLight : colors.green }}>
                  {submitting ? tr('saving') : myReview ? tr('updateDone') : tr('submit')}
                </button>
                {myReview && (
                  <button type="button" onClick={() => setIsEditing(false)}
                    className="px-4 py-2 rounded-lg text-sm font-bold border transition hover:opacity-70"
                    style={{ color: colors.black, borderColor: colors.border }}>
                    {tr('cancel')}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      ) : (
        <div className="mb-6 p-4 rounded-xl border-2 text-center"
          style={{ borderColor: colors.border }}>
          <p className="text-sm mb-2" style={{ color: colors.blackLight }}>
            {tr('loginRequired')}
          </p>
          <Link href="/login"
            className="text-sm font-bold hover:opacity-70 transition"
            style={{ color: colors.green }}>
            {tr('loginLink')} →
          </Link>
        </div>
      )}

      {/* 리뷰 목록 */}
      {reviews.length > 0 ? (
        <div className="flex flex-col gap-4">
          {reviews.map((r) => {
            const isOwn = r.users?.id === userId
            return (
              <div key={r.id} className="rounded-xl border-2 p-4"
                style={{ borderColor: isOwn ? colors.green + '44' : colors.border }}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs text-white"
                      style={{ backgroundColor: colors.green }}>
                      {r.users?.name?.charAt(0) || '?'}
                    </div>
                    <span className="text-sm font-medium" style={{ color: colors.black }}>
                      {r.users?.name || tr('anonymous')}
                      {isOwn && (
                        <span className="ml-1 text-xs" style={{ color: colors.green }}>{tr('mine')}</span>
                      )}
                    </span>
                    {renderStars(r.rating)}
                  </div>
                  <span className="text-xs" style={{ color: colors.blackLight }}>
                    {formatDate(r.created_at, locale)}
                  </span>
                </div>
                {r.is_spoiler && (
                  <span className="text-xs px-2 py-0.5 rounded-full mb-2 inline-block"
                    style={{ backgroundColor: colors.red + '22', color: colors.red }}>
                    ⚠️ {tr('spoilerBadge')}
                  </span>
                )}
                {r.content && (
                  <p className="text-sm" style={{ color: colors.blackLight }}>{r.content}</p>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="py-8 text-center rounded-xl border-2"
          style={{ borderColor: colors.border }}>
          <p className="text-sm" style={{ color: colors.blackLight }}>
            {tr('empty')}
          </p>
        </div>
      )}
    </section>
  )
}
