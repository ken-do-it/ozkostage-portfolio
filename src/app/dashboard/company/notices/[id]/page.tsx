'use client'

/**
 * [극단 관리 - 공지 수정/삭제 페이지] - /dashboard/company/notices/[id]
 *
 * company_admin이 기존 공지를 수정하거나 삭제하는 페이지입니다.
 * - 제목, 내용, 이미지 URL, 고정 여부 수정 가능
 * - 삭제 버튼: confirm 후 완전 삭제
 */
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useParams } from 'next/navigation'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'

export default function EditNoticePage() {
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [isPinned, setIsPinned] = useState(false)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const supabase = createClient()

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return router.push('/login')

      const { data: profile } = await supabase
        .from('users')
        .select('role, company_id')
        .eq('id', user.id)
        .single()

      if (!profile || (profile.role !== 'company_admin' && profile.role !== 'super_admin')) {
        return router.push('/dashboard')
      }

      let noticeQuery = supabase
        .from('notices')
        .select('*')
        .eq('id', id)
      if (profile.role !== 'super_admin') {
        if (!profile.company_id) return router.push('/dashboard')
        noticeQuery = noticeQuery.eq('company_id', profile.company_id)
      }
      const { data: notice } = await noticeQuery.single()

      if (!notice) {
        router.push('/dashboard/company/notices')
        return
      }

      setTitle(notice.title || '')
      setContent(notice.content || '')
      setImageUrl(notice.image_url || '')
      setIsPinned(notice.is_pinned ?? false)
      setFetching(false)
    }
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error: updateError } = await supabase
      .from('notices')
      .update({
        title: title.trim(),
        content: content.trim(),
        image_url: imageUrl.trim() || null,
        is_pinned: isPinned,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (updateError) {
      setError(t('noticeUpdateError') + updateError.message)
      setLoading(false)
      return
    }

    router.push('/dashboard/company/notices?saved=1')
    router.refresh()
  }

  const handleDelete = async () => {
    if (!confirm(`"${title}" ${t('noticeDeleteConfirm')}`)) return

    const { error: deleteError } = await supabase
      .from('notices').delete().eq('id', id)

    if (deleteError) {
      setError(t('noticeDeleteError') + deleteError.message)
      return
    }

    router.push('/dashboard/company/notices')
    router.refresh()
  }

  const inputStyle = { borderColor: colors.border, color: colors.black, backgroundColor: colors.background }
  const inputClass = "w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"

  if (fetching) return (
    <div className="flex items-center justify-center h-64">
      <p style={{ color: colors.blackLight }}>{tCommon('loading')}</p>
    </div>
  )

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold" style={{ color: colors.black }}>
          📢 {t('noticeEditTitle')}
        </h1>
        <button onClick={handleDelete}
          className="px-4 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
          style={{ backgroundColor: colors.red }}>
          {tCommon('delete')}
        </button>
      </div>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {t('noticeEditSubtitle')}
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* 고정 공지 */}
        <div className="flex items-center gap-3 p-4 rounded-xl border-2" style={{ borderColor: colors.border }}>
          <div className="flex-1">
            <div className="font-semibold text-sm" style={{ color: colors.black }}>{t('noticePinLabel')}</div>
            <div className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
              {t('noticePinHint')}
            </div>
          </div>
          <button type="button" onClick={() => setIsPinned(!isPinned)}
            className="w-12 h-6 rounded-full transition-colors relative"
            style={{ backgroundColor: isPinned ? colors.gold : colors.border }}>
            <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all"
              style={{ left: isPinned ? '26px' : '2px' }} />
          </button>
        </div>

        {/* 제목 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>{t('noticeTitleLabel')}</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
            className={inputClass} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            required />
        </div>

        {/* 내용 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>{t('noticeContentLabel')}</label>
          <textarea value={content} onChange={(e) => setContent(e.target.value)}
            rows={10} className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition resize-none"
            style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            required />
        </div>

        {/* 이미지 URL */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('noticeImageLabel')}
            <span className="font-normal text-xs ml-1" style={{ color: colors.blackLight }}>{t('noticeOptional')}</span>
          </label>
          <input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)}
            className={inputClass} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder="https://..." />
        </div>

        {error && (
          <div className="rounded-lg px-4 py-3 border"
            style={{ backgroundColor: colors.red + '11', borderColor: colors.red }}>
            <p className="text-sm" style={{ color: colors.red }}>{error}</p>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading}
            className="px-6 py-2.5 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
            style={{ backgroundColor: loading ? colors.blackLight : colors.green }}>
            {loading ? t('noticeSaving') : tCommon('save')}
          </button>
          <button type="button" onClick={() => router.back()}
            className="px-6 py-2.5 rounded-lg text-sm font-bold border transition hover:opacity-70"
            style={{ color: colors.black, borderColor: colors.border }}>
            {tCommon('cancel')}
          </button>
        </div>

      </form>
    </div>
  )
}
