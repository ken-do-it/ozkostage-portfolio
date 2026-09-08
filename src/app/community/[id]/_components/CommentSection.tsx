'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { colors } from '@/lib/colors'
import { useTranslations, useLocale } from 'next-intl'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import ReportLink from '@/components/ReportLink'
import { formatDate } from '@/lib/date'

interface Comment {
  id: string
  content: string
  parent_id: string | null
  created_at: string
  author_id: string
  users: { id: string; name: string } | null
}

interface Props {
  postId: string
  initialComments: Comment[]
  currentUserId: string | null
}

export default function CommentSection({ postId, initialComments, currentUserId }: Props) {
  const t = useTranslations('community')
  const locale = useLocale()
  const supabase = createClient()
  const router = useRouter()

  const [comments, setComments] = useState<Comment[]>(initialComments)
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // 수정 상태
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editContent, setEditContent] = useState('')

  // 답글 상태
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState('')
  const [replySubmitting, setReplySubmitting] = useState(false)
  const [mutationError, setMutationError] = useState('')

  const refreshComments = async () => {
    const { data } = await supabase
      .from('post_comments')
      .select(`id, content, parent_id, created_at, author_id, users ( id, name )`)
      .eq('post_id', postId)
      .eq('is_deleted', false)
      .order('created_at', { ascending: true })
    if (data) setComments(data as unknown as Comment[])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentUserId || !newComment.trim()) return
    setSubmitting(true)
    setMutationError('')

    const { error } = await supabase.from('post_comments').insert({
      post_id: postId,
      author_id: currentUserId,
      content: newComment.trim(),
    })

    if (error) {
      setMutationError(t('commentAddFailed'))
      setSubmitting(false)
      return
    }

    setNewComment('')
    await refreshComments()
    setSubmitting(false)
    router.refresh()
  }

  const handleReplySubmit = async (parentId: string) => {
    if (!currentUserId || !replyContent.trim()) return
    setReplySubmitting(true)
    setMutationError('')

    const { error } = await supabase.from('post_comments').insert({
      post_id: postId,
      author_id: currentUserId,
      parent_id: parentId,
      content: replyContent.trim(),
    })

    if (error) {
      setMutationError(t('commentAddFailed'))
      setReplySubmitting(false)
      return
    }

    setReplyContent('')
    setReplyingTo(null)
    await refreshComments()
    setReplySubmitting(false)
    router.refresh()
  }

  const handleEditSave = async (commentId: string) => {
    if (!editContent.trim()) return
    setMutationError('')
    const res = await fetch('/api/community/comments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ commentId, content: editContent.trim() }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setMutationError(data.error ?? t('commentEditFailed'))
      return
    }

    setEditingId(null)
    setEditContent('')
    await refreshComments()
  }

  const handleDelete = async (commentId: string) => {
    if (!confirm(t('commentDeleteConfirm'))) return

    setMutationError('')
    const res = await fetch('/api/community/comments', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ commentId }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setMutationError(data.error ?? t('commentDeleteFailed'))
      return
    }

    await refreshComments()
    router.refresh()
  }

  // 최상위 댓글과 대댓글 분리
  const topLevel = comments.filter(c => !c.parent_id)
  const getReplies = (parentId: string) => comments.filter(c => c.parent_id === parentId)

  const renderComment = (comment: Comment, isReply = false) => {
    const isOwn = comment.author_id === currentUserId
    const isEditing = editingId === comment.id
    const replies = getReplies(comment.id)
    const isReplying = replyingTo === comment.id

    return (
      /* id 는 신고 링크가 해당 댓글로 바로 이동하기 위한 앵커다 */
      <div key={comment.id} id={`comment-${comment.id}`} className={isReply ? 'ml-8 mt-2' : ''}>
        <div
          className="rounded-xl border-2 p-4"
          style={{ borderColor: isOwn ? colors.green + '44' : colors.border }}>
          {/* 작성자 + 날짜 */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs text-white"
                style={{ backgroundColor: isReply ? colors.blue : colors.green }}>
                {comment.users?.name?.charAt(0) ?? '?'}
              </div>
              <span className="text-sm font-medium" style={{ color: colors.black }}>
                {comment.users?.name ?? '익명'}
                {isOwn && (
                  <span className="ml-1 text-xs" style={{ color: colors.green }}>(나)</span>
                )}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs" style={{ color: colors.blackLight }}>
                {formatDate(comment.created_at, locale)}
              </span>
              {isOwn && !isEditing && (
                <div className="flex gap-1">
                  <button
                    onClick={() => { setEditingId(comment.id); setEditContent(comment.content) }}
                    className="text-xs px-2 py-0.5 rounded border transition hover:opacity-70"
                    style={{ color: colors.blue, borderColor: colors.blue + '66' }}>
                    {t('commentEdit')}
                  </button>
                  <button
                    onClick={() => handleDelete(comment.id)}
                    className="text-xs px-2 py-0.5 rounded border transition hover:opacity-70"
                    style={{ color: colors.red, borderColor: colors.red + '66' }}>
                    {t('commentDelete')}
                  </button>
                </div>
              )}
              {/* 자기 댓글은 신고할 일이 없다 */}
              {!isOwn && !isEditing && (
                <ReportLink
                  kind="comment"
                  path={`/community/${postId}#comment-${comment.id}`}
                  label={t('reportBtn')}
                />
              )}
            </div>
          </div>

          {/* 내용 or 수정 폼 */}
          {isEditing ? (
            <div className="flex gap-2 mt-1">
              <input
                value={editContent}
                onChange={e => setEditContent(e.target.value)}
                maxLength={1000}
                className="flex-1 border-2 rounded-lg px-3 py-1.5 text-sm focus:outline-none"
                style={{ borderColor: colors.green, color: colors.black, backgroundColor: colors.background }}
                onKeyDown={e => { if (e.key === 'Enter') handleEditSave(comment.id) }}
              />
              <button
                onClick={() => handleEditSave(comment.id)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold text-white"
                style={{ backgroundColor: colors.green }}>
                저장
              </button>
              <button
                onClick={() => { setEditingId(null); setEditContent('') }}
                className="px-3 py-1.5 rounded-lg text-xs font-bold border"
                style={{ color: colors.black, borderColor: colors.border }}>
                취소
              </button>
            </div>
          ) : (
            <p className="text-sm leading-relaxed" style={{ color: colors.blackLight }}>
              {comment.content}
            </p>
          )}

          {/* 답글 버튼 (최상위 댓글에만) */}
          {!isReply && currentUserId && !isEditing && (
            <button
              onClick={() => setReplyingTo(isReplying ? null : comment.id)}
              className="mt-2 text-xs hover:opacity-70 transition"
              style={{ color: colors.blackLight }}>
              {t('replyBtn')}
            </button>
          )}
        </div>

        {/* 답글 입력창 */}
        {isReplying && (
          <div className="ml-8 mt-2 flex gap-2">
            <input
              value={replyContent}
              onChange={e => setReplyContent(e.target.value)}
              maxLength={1000}
              className="flex-1 border-2 rounded-lg px-3 py-2 text-sm focus:outline-none"
              style={{ borderColor: colors.blue, color: colors.black, backgroundColor: colors.background }}
              placeholder={t('replyPlaceholder')}
              onKeyDown={e => { if (e.key === 'Enter') handleReplySubmit(comment.id) }}
            />
            <button
              onClick={() => handleReplySubmit(comment.id)}
              disabled={replySubmitting}
              className="px-4 py-2 rounded-lg text-sm font-bold text-white"
              style={{ backgroundColor: replySubmitting ? colors.blackLight : colors.blue }}>
              {t('commentSubmit')}
            </button>
            <button
              onClick={() => { setReplyingTo(null); setReplyContent('') }}
              className="px-4 py-2 rounded-lg text-sm font-bold border"
              style={{ color: colors.black, borderColor: colors.border }}>
              취소
            </button>
          </div>
        )}

        {/* 대댓글 목록 */}
        {replies.length > 0 && (
          <div className="mt-2 flex flex-col gap-2">
            {replies.map(reply => renderComment(reply, true))}
          </div>
        )}
      </div>
    )
  }

  return (
    <section>
      <h2 className="text-lg font-bold mb-4" style={{ color: colors.black }}>
        {t('commentTitle')}
        {comments.length > 0 && (
          <span className="ml-2 text-sm font-normal" style={{ color: colors.blackLight }}>
            ({comments.length})
          </span>
        )}
      </h2>

      {mutationError && (
        <p className="mb-4 rounded-lg border px-3 py-2 text-sm"
          style={{ color: colors.red, borderColor: colors.red }}>
          {mutationError}
        </p>
      )}

      {/* 댓글 작성 */}
      {currentUserId ? (
        <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
          <input
            value={newComment}
            onChange={e => setNewComment(e.target.value)}
            className="flex-1 border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none"
            style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}
            onFocus={e => (e.target.style.borderColor = colors.green)}
            onBlur={e => (e.target.style.borderColor = colors.border)}
            placeholder={t('commentPlaceholder')}
            maxLength={1000}
          />
          <button
            type="submit"
            disabled={submitting || !newComment.trim()}
            className="px-4 py-2.5 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
            style={{ backgroundColor: submitting ? colors.blackLight : colors.green }}>
            {submitting ? t('commentSubmitting') : t('commentSubmit')}
          </button>
        </form>
      ) : (
        <div className="mb-6 p-4 rounded-xl border-2 text-center"
          style={{ borderColor: colors.border }}>
          <p className="text-sm mb-2" style={{ color: colors.blackLight }}>
            {t('commentLoginHint')}
          </p>
          <Link href="/login"
            className="text-sm font-bold hover:opacity-70 transition"
            style={{ color: colors.green }}>
            로그인하기 →
          </Link>
        </div>
      )}

      {/* 댓글 목록 */}
      {topLevel.length === 0 ? (
        <div className="py-8 text-center rounded-xl border-2"
          style={{ borderColor: colors.border }}>
          <p className="text-sm" style={{ color: colors.blackLight }}>{t('commentEmpty')}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {topLevel.map(comment => renderComment(comment))}
        </div>
      )}
    </section>
  )
}
