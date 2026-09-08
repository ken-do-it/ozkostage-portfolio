'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { toUserMessage } from '@/lib/dbErrors'
import { communityImagePath, uploadCommunityImage } from '@/lib/communityMedia'

const CATEGORIES = ['free', 'meetup'] as const
type Category = typeof CATEGORIES[number]

export default function EditPostPage() {
  const t = useTranslations('community')
  const tCommon = useTranslations('common')
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const supabase = createClient()

  const [category, setCategory] = useState<Category>('free')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [location, setLocation] = useState('')
  const [scheduleText, setScheduleText] = useState('')
  const [timeText, setTimeText] = useState('')
  const [feeText, setFeeText] = useState('')
  const [externalUrl, setExternalUrl] = useState('')
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [removeImage, setRemoveImage] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)
  const [fetching, setFetching] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const init = async () => {
      // getUser: 저장된 JWT 를 그대로 믿지 않고 서버에 확인한다 (삭제·차단된 계정 차단)
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return router.push('/login')
      setUserId(user.id)

      const { data: post } = await supabase
        .from('posts')
        .select('category, title, content, author_id, image_urls, location, schedule_text, time_text, fee_text, external_url')
        .eq('id', id)
        .eq('is_deleted', false)
        .maybeSingle()

      if (!post || post.author_id !== user.id) {
        router.push('/community')
        return
      }

      setCategory(post.category as Category)
      setTitle(post.title)
      setContent(post.content)
      setLocation(post.location ?? '')
      setScheduleText(post.schedule_text ?? '')
      setTimeText(post.time_text ?? '')
      setFeeText(post.fee_text ?? '')
      setExternalUrl(post.external_url ?? '')
      setExistingImageUrl(post.image_urls?.[0] ?? null)
      setFetching(false)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    if (!userId) return
    let newUploadPath: string | null = null
    let nextImageUrl = removeImage ? null : existingImageUrl
    try {
      if (imageFile) {
        const uploaded = await uploadCommunityImage(supabase, userId, imageFile)
        newUploadPath = uploaded.path
        nextImageUrl = uploaded.publicUrl
      }
    } catch (uploadError) {
      const code = uploadError instanceof Error ? uploadError.message : ''
      setError(code === 'invalid-image-type' ? t('imageTypeError') : code === 'image-too-large' ? t('imageSizeError') : t('imageUploadError'))
      setSubmitting(false)
      return
    }

    const { error: updateError } = await supabase
      .from('posts')
      .update({
        category,
        title: title.trim(),
        content: content.trim(),
        image_urls: nextImageUrl ? [nextImageUrl] : [],
        location: category === 'meetup' ? location.trim() || null : null,
        schedule_text: category === 'meetup' ? scheduleText.trim() || null : null,
        time_text: category === 'meetup' ? timeText.trim() || null : null,
        fee_text: category === 'meetup' ? feeText.trim() || null : null,
        external_url: externalUrl.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (updateError) {
      if (newUploadPath) await supabase.storage.from('community').remove([newUploadPath])
      setError(toUserMessage(updateError, '수정에 실패했습니다. 잠시 후 다시 시도해주세요.'))
      setSubmitting(false)
      return
    }

    if ((imageFile || removeImage) && existingImageUrl) {
      const oldPath = communityImagePath(existingImageUrl)
      if (oldPath) await supabase.storage.from('community').remove([oldPath])
    }

    router.refresh()
    router.push(`/community/${id}`)
  }

  const inputStyle = {
    borderColor: colors.border,
    color: colors.black,
    backgroundColor: colors.background,
  }
  const inputClass = 'w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition'

  const categoryLabelMap: Record<Category, string> = {
    free: t('categoryFree'),
    meetup: t('categoryMeetup'),
  }

  if (fetching) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <p style={{ color: colors.blackLight }}>{tCommon('loading')}</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <Link
        href={`/community/${id}`}
        className="text-sm hover:opacity-70 transition mb-6 inline-block"
        style={{ color: colors.blackLight }}>
        {t('backToList')}
      </Link>

      <h1 className="text-2xl font-bold mb-8" style={{ color: colors.black }}>
        ✏️ {t('editTitle')}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* 카테고리 */}
        <div>
          <label className="block text-sm font-semibold mb-2" style={{ color: colors.black }}>
            {t('categoryLabel')}
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className="px-4 py-1.5 rounded-full text-sm font-medium transition border-2"
                style={{
                  backgroundColor: category === cat ? colors.green : 'transparent',
                  color: category === cat ? '#fff' : colors.blackLight,
                  borderColor: category === cat ? colors.green : colors.border,
                }}>
                {categoryLabelMap[cat]}
              </button>
            ))}
          </div>
        </div>

        {/* 제목 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('titleLabel')}
          </label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className={inputClass}
            style={inputStyle}
            onFocus={e => (e.target.style.borderColor = colors.green)}
            onBlur={e => (e.target.style.borderColor = colors.border)}
            maxLength={100}
            required
          />
        </div>

        {/* 내용 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('contentLabel')}
          </label>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={12}
            className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition resize-none"
            style={inputStyle}
            onFocus={e => (e.target.style.borderColor = colors.green)}
            onBlur={e => (e.target.style.borderColor = colors.border)}
            maxLength={10000}
            required
          />
        </div>

        {category === 'meetup' && (
          <fieldset className="space-y-4 rounded-xl border-2 p-4" style={{ borderColor: colors.border }}>
            <legend className="px-2 text-sm font-bold">{t('meetupInfoTitle')}</legend>
            <label className="block text-sm font-semibold"><span className="mb-1 block">{t('locationLabel')}</span><input value={location} onChange={e => setLocation(e.target.value)} className={inputClass} style={inputStyle} maxLength={200} /></label>
            <label className="block text-sm font-semibold"><span className="mb-1 block">{t('scheduleLabel')}</span><input value={scheduleText} onChange={e => setScheduleText(e.target.value)} className={inputClass} style={inputStyle} maxLength={120} /></label>
            <label className="block text-sm font-semibold"><span className="mb-1 block">{t('timeLabel')}</span><input value={timeText} onChange={e => setTimeText(e.target.value)} className={inputClass} style={inputStyle} maxLength={120} /></label>
            <label className="block text-sm font-semibold"><span className="mb-1 block">{t('feeLabel')}</span><input value={feeText} onChange={e => setFeeText(e.target.value)} className={inputClass} style={inputStyle} maxLength={120} /></label>
          </fieldset>
        )}

        <div>
          <label className="mb-1 block text-sm font-semibold">{t('externalUrlLabel')}</label>
          <input type="url" value={externalUrl} onChange={e => setExternalUrl(e.target.value)} className={inputClass} style={inputStyle} maxLength={1000} />
          <p className="mt-1 text-xs" style={{ color: colors.blackLight }}>{t('externalUrlHint')}</p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold">{t('imageLabel')}</label>
          {existingImageUrl && !removeImage && !imageFile && (
            <div className="mb-3 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={existingImageUrl} alt="" className="h-20 w-28 rounded-lg object-cover" />
              <button type="button" onClick={() => setRemoveImage(true)} className="text-sm underline">{t('removeImage')}</button>
            </div>
          )}
          <input type="file" accept="image/jpeg,image/png,image/webp"
            onChange={e => { setImageFile(e.target.files?.[0] ?? null); setRemoveImage(false) }} className="block w-full text-sm" />
          <p className="mt-1 text-xs" style={{ color: colors.blackLight }}>{t('imageHint')}</p>
        </div>

        {error && (
          <div className="rounded-lg px-4 py-3 border"
            style={{ backgroundColor: colors.red + '11', borderColor: colors.red }}>
            <p className="text-sm" style={{ color: colors.red }}>{error}</p>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
            style={{ backgroundColor: submitting ? colors.blackLight : colors.green }}>
            {submitting ? t('submitting') : t('submitBtnEdit')}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2.5 rounded-lg text-sm font-bold border transition hover:opacity-70"
            style={{ color: colors.black, borderColor: colors.border }}>
            {tCommon('cancel')}
          </button>
        </div>

      </form>
    </div>
  )
}
