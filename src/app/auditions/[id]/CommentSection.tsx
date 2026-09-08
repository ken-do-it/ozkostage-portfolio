'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { useLocale, useTranslations } from 'next-intl'
import { formatDate } from '@/lib/date'
import { toUserMessage } from '@/lib/dbErrors'

interface Comment {
  id: string
  content: string
  created_at: string
  users: { id: string; name: string } | null
}

export default function CommentSection({ auditionId }: { auditionId: string }) {
  const [comments, setComments] = useState<Comment[]>([])
  const [userId, setUserId] = useState<string | null>(null)
  const [content, setContent] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editContent, setEditContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const t = useTranslations('auditions')
  const tCommon = useTranslations('common')
  const supabase = createClient()

  const locale = useLocale()
  const fetchComments = async () => {
    const { data } = await supabase
      .from('audition_comments')
      .select('id, content, created_at, users ( id, name )')
      .eq('audition_id', auditionId)
      .order('created_at', { ascending: false })
    if (data) setComments(data as unknown as Comment[])
  }

  useEffect(() => {
    const init = async () => {
      await fetchComments()
      // getUser: 저장된 JWT 를 그대로 믿지 않고 서버에 확인한다 (삭제·차단된 계정 차단)
      const { data: { user } } = await supabase.auth.getUser()
      if (user) setUserId(user.id)
      setLoading(false)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auditionId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId || !content.trim()) return
    setSubmitting(true)
    setError('')

    const { error: insertError } = await supabase
      .from('audition_comments')
      .insert({ audition_id: auditionId, user_id: userId, content: content.trim() })

    if (insertError) { setError(toUserMessage(insertError, t('commentAddFailed'))); setSubmitting(false); return }

    setContent('')
    await fetchComments()
    setSubmitting(false)
  }

  const handleEdit = async (id: string) => {
    if (!editContent.trim()) return
    const { error: updateError } = await supabase
      .from('audition_comments')
      .update({ content: editContent.trim(), updated_at: new Date().toISOString() })
      .eq('id', id)

    if (updateError) { setError(toUserMessage(updateError, t('commentEditFailed'))); return }
    setEditingId(null)
    await fetchComments()
  }

  const handleDelete = async (id: string) => {
    if (!confirm(t('commentDeleteConfirm'))) return
    await supabase.from('audition_comments').delete().eq('id', id)
    await fetchComments()
  }

  if (loading) return null

  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold mb-6" style={{ color: colors.black }}>
        {t('commentsHeading')} {comments.length > 0 && `(${comments.length})`}
      </h2>

      {/* 댓글 작성 폼 */}
      {userId ? (
        <form onSubmit={handleSubmit} className="mb-8">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            className="w-full border-2 rounded-xl px-4 py-3 text-sm focus:outline-none transition resize-none mb-2"
            style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder={t('commentPlaceholder')} />
          {error && <p className="text-xs mb-2" style={{ color: colors.red }}>{error}</p>}
          <button
            type="submit"
            disabled={submitting || !content.trim()}
            className="px-5 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
            style={{ backgroundColor: submitting || !content.trim() ? colors.blackLight : colors.green }}>
            {submitting ? t('commentSubmitting') : t('commentSubmit')}
          </button>
        </form>
      ) : (
        <div className="mb-8 p-4 rounded-xl border-2 text-center"
          style={{ borderColor: colors.border }}>
          <p className="text-sm mb-2" style={{ color: colors.blackLight }}>
            {t('commentLoginRequired')}
          </p>
          <Link href="/login"
            className="text-sm font-bold hover:opacity-70 transition"
            style={{ color: colors.green }}>
            {t('commentLoginBtn')}
          </Link>
        </div>
      )}

      {/* 댓글 목록 */}
      {comments.length > 0 ? (
        <div className="flex flex-col gap-3">
          {comments.map((c) => {
            const isOwn = c.users?.id === userId
            return (
              <div key={c.id} className="rounded-xl border-2 p-4"
                style={{ borderColor: isOwn ? colors.green + '44' : colors.border }}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs text-white font-bold"
                      style={{ backgroundColor: colors.green }}>
                      {c.users?.name?.charAt(0) || '?'}
                    </div>
                    <span className="text-sm font-medium" style={{ color: colors.black }}>
                      {c.users?.name || t('commentAnonymous')}
                      {isOwn && <span className="ml-1 text-xs" style={{ color: colors.green }}>{t('commentMine')}</span>}
                    </span>
                    <span className="text-xs" style={{ color: colors.blackLight }}>
                      {formatDate(c.created_at, locale)}
                    </span>
                  </div>
                  {isOwn && editingId !== c.id && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => { setEditingId(c.id); setEditContent(c.content) }}
                        className="text-xs px-2.5 py-1 rounded-lg border transition hover:opacity-70"
                        style={{ color: colors.blue, borderColor: colors.blue }}>
                        {tCommon('edit')}
                      </button>
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="text-xs px-2.5 py-1 rounded-lg border transition hover:opacity-70"
                        style={{ color: colors.red, borderColor: colors.red + '66' }}>
                        {tCommon('delete')}
                      </button>
                    </div>
                  )}
                </div>

                {editingId === c.id ? (
                  <div>
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={2}
                      className="w-full border-2 rounded-lg px-3 py-2 text-sm focus:outline-none transition resize-none mb-2"
                      style={{ borderColor: colors.green, color: colors.black, backgroundColor: colors.background }} />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(c.id)}
                        className="text-xs px-3 py-1.5 rounded-lg text-white font-bold transition hover:opacity-80"
                        style={{ backgroundColor: colors.green }}>
                        {t('commentEditDone')}
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="text-xs px-3 py-1.5 rounded-lg border transition hover:opacity-70"
                        style={{ color: colors.black, borderColor: colors.border }}>
                        {tCommon('cancel')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm leading-relaxed" style={{ color: colors.blackLight }}>
                    {c.content}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="py-8 text-center rounded-xl border-2"
          style={{ borderColor: colors.border }}>
          <p className="text-sm" style={{ color: colors.blackLight }}>
            {t('commentEmpty')}
          </p>
        </div>
      )}
    </section>
  )
}
