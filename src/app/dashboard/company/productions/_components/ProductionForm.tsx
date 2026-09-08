'use client'

/**
 * [공연 등록 폼]
 *
 * 극단 관리자용(/dashboard/company/productions/new)과 운영자용
 * (/dashboard/admin/productions/new)이 극단 선택 드롭다운 하나만 빼고 같은 폼이었습니다.
 * 두 파일에 600줄씩 복제돼 있어 필드를 추가할 때 한쪽을 빠뜨리기 쉬웠으므로 여기로 모았습니다.
 *
 * - 극단 관리자: fixedCompanyId 로 자기 극단 고정
 * - 운영자: companyOptions 를 넘기면 극단 선택 드롭다운이 나타난다
 */
import { useEffect, useState, type ReactNode } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { colors } from '@/lib/colors'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPaperclip } from '@fortawesome/free-solid-svg-icons'
import { useSchedules } from '../_hooks/useSchedules'
import ScheduleSection from '../[id]/_components/ScheduleSection'
import { useTranslations } from 'next-intl'
import { buildProductionSchema, extractErrors } from '@/lib/validation'
import { useFormValidation } from '@/lib/useFormValidation'
import PriceInput from '@/components/PriceInput'

export type CompanyOption = { id: string; name: string }

type Props = {
  heading: string
  subtitle?: string
  /** 저장 후 이동할 경로. 등록일 때는 새로 만들어진 id 를 받아 경로를 만들 수 있다 */
  redirectTo: string | ((savedId: string) => string)
  /** 극단 관리자 — 자기 극단으로 고정된다 */
  fixedCompanyId?: string | null
  /** 운영자 — 넘기면 극단 선택 드롭다운이 나타난다 */
  companyOptions?: CompanyOption[]
  /** 넘기면 수정 모드 — 기존 값을 불러와 update 한다 */
  productionId?: string
  /** 제목 오른쪽에 놓을 요소 (삭제 버튼 등) */
  headerAction?: ReactNode
  /** 폼 아래에 붙일 요소 (출연진 관리 등) */
  children?: ReactNode
}

export default function ProductionForm({
  heading, subtitle, redirectTo, fixedCompanyId, companyOptions,
  productionId, headerAction, children,
}: Props) {
  const isEdit = Boolean(productionId)
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const tv = useTranslations('validation')

  // 운영자는 직접 고르고, 극단 관리자는 자기 극단으로 고정된다
  const [selectedCompanyId, setSelectedCompanyId] = useState('')
  const companyId = companyOptions ? selectedCompanyId : (fixedCompanyId ?? null)

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [genre, setGenre] = useState('')
  const [status, setStatus] = useState('upcoming')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [venue, setVenue] = useState('')
  const [venueAddress, setVenueAddress] = useState('')
  const [ticketUrl, setTicketUrl] = useState('')
  const [ticketPrice, setTicketPrice] = useState('')
  const [ticketPriceOnLink, setTicketPriceOnLink] = useState(false)
  const [studentPrice, setStudentPrice] = useState('')
  const [promoVideoUrls, setPromoVideoUrls] = useState<string[]>([''])
  const [duration, setDuration] = useState('')
  const [isPublished, setIsPublished] = useState(false)
  const [earlyBirdPrice, setEarlyBirdPrice] = useState('')
  const [earlyBirdDeadline, setEarlyBirdDeadline] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { fieldErrors, validateNow } = useFormValidation(
    { title, slug, startDate, endDate, earlyBirdDeadline },
    (v) => {
      // 이미 지난 공연을 수정하는 것은 정상이므로, 미래 날짜 요구는 등록할 때만 적용한다
      const r = buildProductionSchema(tv, { requireFutureDates: !isEdit }).safeParse(v)
      return r.success ? {} : extractErrors(r.error)
    },
  )

  const [posterFile, setPosterFile] = useState<File | null>(null)
  const [pamphletFile, setPamphletFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [ticketQrUrl, setTicketQrUrl] = useState('')
  const [uploadingQr, setUploadingQr] = useState(false)
  // 수정 모드에서 이미 올려둔 파일 (교체하지 않으면 그대로 둔다)
  const [existingPosterUrl, setExistingPosterUrl] = useState<string | null>(null)
  const [existingPamphletUrl, setExistingPamphletUrl] = useState<string | null>(null)
  const [fetching, setFetching] = useState(Boolean(productionId))

  const router = useRouter()
  const supabase = createClient()
  const scheduleHook = useSchedules()

  // 수정 모드: 기존 값과 회차를 불러온다
  useEffect(() => {
    if (!productionId) return
    const load = async () => {
      const { data } = await supabase
        .from('productions').select('*').eq('id', productionId).single()

      if (data) {
        setTitle(data.title || '')
        setSlug(data.slug || '')
        setDescription(data.description || '')
        setGenre(data.genre || '')
        setStatus(data.status || 'upcoming')
        setStartDate(data.performance_start || '')
        setEndDate(data.performance_end || '')
        setVenue(data.venue || '')
        setVenueAddress(data.venue_address || '')
        setTicketUrl(data.ticket_url || '')
        setTicketPrice(data.ticket_price || '')
        setTicketPriceOnLink(data.ticket_price_on_link || false)
        setStudentPrice(data.student_price || '')
        setPromoVideoUrls(data.promo_video_urls?.length ? data.promo_video_urls : [''])
        setDuration(data.duration_minutes?.toString() || '')
        setIsPublished(data.is_published || false)
        setEarlyBirdPrice(data.early_bird_price || '')
        setEarlyBirdDeadline(data.early_bird_deadline || '')
        setExistingPosterUrl(data.poster_url || null)
        setExistingPamphletUrl(data.pamphlet_url || null)
        setTicketQrUrl(data.ticket_qr_url || '')
      }

      const { data: schedulesData } = await supabase
        .from('performance_schedules')
        .select('id, show_date, show_time, show_end_time, show_number, notes')
        .eq('production_id', productionId)
        .order('show_date', { ascending: true })
        .order('show_time', { ascending: true, nullsFirst: true })

      if (schedulesData) scheduleHook.setSchedulesFromDb(schedulesData as never)
      setFetching(false)
    }
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productionId])

  const handleTitleChange = (value: string) => {
    setTitle(value)
    const autoSlug = value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    if (autoSlug) setSlug(autoSlug)
  }

  const handleQrUpload = async (file: File) => {
    const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']
    if (!ALLOWED.includes(file.type)) { setError(t('prodFormImageTypeError')); return }
    if (file.size > 5 * 1024 * 1024) { setError('QR 이미지는 5MB 이하여야 합니다.'); return }
    if (!companyId) { setError(companyOptions ? t('formCompanyRequired') : t('prodNoCompany')); return }
    setUploadingQr(true)
    setError('')
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `qrcodes/${companyId}/${Date.now()}.${fileExt}`
      const { error: uploadError } = await supabase.storage.from('productions').upload(fileName, file)
      if (uploadError) throw uploadError
      const { data: { publicUrl } } = supabase.storage.from('productions').getPublicUrl(fileName)
      setTicketQrUrl(publicUrl)
    } catch (e: unknown) {
      setError(t('prodFormQrUploadError') + ': ' + (e instanceof Error ? e.message : String(e)))
    } finally {
      setUploadingQr(false)
    }
  }

  const uploadFile = async (file: File, folder: string) => {
    if (!companyId) throw new Error(companyOptions ? t('formCompanyRequired') : t('prodNoCompany'))
    const ALLOWED_IMAGE = ['image/jpeg', 'image/png', 'image/webp']
    const ALLOWED_PDF = ['application/pdf']
    const isPamphlet = folder === 'pamphlets'
    const allowed = isPamphlet ? [...ALLOWED_IMAGE, ...ALLOWED_PDF] : ALLOWED_IMAGE
    if (!allowed.includes(file.type)) throw new Error(t('prodFormFileTypeError'))
    const maxMB = isPamphlet ? 20 : 10
    if (file.size > maxMB * 1024 * 1024) throw new Error(`파일 크기가 ${maxMB}MB를 초과합니다.`)
    const fileExt = file.name.split('.').pop()
    const fileName = `${folder}/${companyId}/${Date.now()}.${fileExt}`
    const { error } = await supabase.storage.from('productions').upload(fileName, file)
    if (error) throw error
    const { data: { publicUrl } } = supabase.storage.from('productions').getPublicUrl(fileName)
    return publicUrl
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!validateNow()) {
      // 오류가 화면 위쪽 필드에만 뜨면 버튼이 안 눌린 것처럼 보인다
      setError(tCommon('validationFailed'))
      return
    }

    setLoading(true)
    setUploading(true)

    // 수정 모드에서 파일을 새로 고르지 않으면 기존 것을 유지한다
    let posterUrl: string | null = existingPosterUrl
    let pamphletUrl: string | null = existingPamphletUrl

    if (posterFile) {
      try { posterUrl = await uploadFile(posterFile, 'posters') }
      catch (err) { setError(t('prodPosterError') + ': ' + (err instanceof Error ? err.message : String(err))); setLoading(false); setUploading(false); return }
    }
    if (pamphletFile) {
      try { pamphletUrl = await uploadFile(pamphletFile, 'pamphlets') }
      catch (err) { setError(t('prodPamphletError') + ': ' + (err instanceof Error ? err.message : String(err))); setLoading(false); setUploading(false); return }
    }
    setUploading(false)

    if (!isEdit && !companyId) {
      // 운영자는 고르지 않은 것이고, 극단 관리자는 소속이 없는 것이라 원인이 다르다
      setError(companyOptions ? t('formCompanyRequired') : t('prodNoCompany'))
      setLoading(false)
      return
    }

    if (!slug) {
      setError(t('prodSlugRequired'))
      setLoading(false)
      return
    }

    const payload = {
      title,
      slug: slug.trim(),
      description: description || null,
      genre: genre || null,
      status,
      performance_start: startDate || null,
      performance_end: endDate || null,
      venue: venue || null,
      venue_address: venueAddress || null,
      ticket_url: ticketUrl || null,
      ticket_qr_url: ticketQrUrl || null,
      ticket_price: ticketPriceOnLink ? null : (ticketPrice || null),
      ticket_price_on_link: ticketPriceOnLink,
      student_price: ticketPriceOnLink ? null : (studentPrice || null),
      promo_video_urls: promoVideoUrls.filter(u => u.trim()),
      duration_minutes: duration ? parseInt(duration) : null,
      poster_url: posterUrl || null,
      pamphlet_url: pamphletUrl || null,
      early_bird_price: earlyBirdPrice || null,
      early_bird_deadline: earlyBirdDeadline || null,
      is_published: isPublished,
    }

    const { data: newProd, error: insertError } = productionId
      ? await supabase.from('productions').update(payload).eq('id', productionId).select('id').single()
      : await supabase.from('productions').insert({ ...payload, company_id: companyId! }).select('id').single()

    if (insertError) {
      if (insertError.message.includes('duplicate')) {
        setError(t('prodSlugDuplicate'))
      } else {
        setError(t('prodFormInsertFailed') + ': ' + insertError.message)
      }
      setLoading(false)
      return
    }

    const savedId = productionId ?? newProd?.id
    if (scheduleHook.schedules.length > 0 && savedId) {
      // 수정 모드는 기존 회차에 id 가 있으므로 upsert 로 덮어쓴다
      await supabase.from('performance_schedules').upsert(
        scheduleHook.schedules.map(s => ({
          ...(s.id ? { id: s.id } : {}),
          production_id: savedId,
          show_date: s.show_date,
          show_time: s.show_time,
          show_end_time: s.show_end_time,
          show_number: s.show_number,
          notes: s.notes,
        }))
      )
    }

    const dest = typeof redirectTo === 'function' ? redirectTo(savedId ?? '') : redirectTo
    router.push(dest)
    router.refresh()
  }

  const inputStyle = { borderColor: colors.border, color: colors.black, backgroundColor: colors.background }
  const inputClass = "w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <p style={{ color: colors.blackLight }}>{tCommon('loading')}</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold" style={{ color: colors.black }}>🎬 {heading}</h1>
        {headerAction}
      </div>
      {subtitle && <p className="text-sm mb-8" style={{ color: colors.blackLight }}>{subtitle}</p>}

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* 극단 선택 — 운영자 화면에서만 */}
        {companyOptions && !isEdit && (
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('prodFormCompanyLabel')} <span style={{ color: colors.red }}>*</span>
            </label>
            <select value={selectedCompanyId} onChange={(e) => setSelectedCompanyId(e.target.value)}
              className={inputClass} style={inputStyle}>
              <option value="">{t('formCompanyPlaceholder')}</option>
              {companyOptions.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* 공개 여부 토글 */}
        <div className="flex items-center gap-3 p-4 rounded-xl border-2" style={{ borderColor: colors.border }}>
          <div className="flex-1">
            <div className="font-semibold text-sm" style={{ color: colors.black }}>{t('prodPublish')}</div>
            <div className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
              {t('prodPublishHint')}
            </div>
          </div>
          <button type="button" onClick={() => setIsPublished(!isPublished)}
            className="w-12 h-6 rounded-full transition-colors relative"
            style={{ backgroundColor: isPublished ? colors.green : colors.border }}>
            <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all"
              style={{ left: isPublished ? '26px' : '2px' }} />
          </button>
        </div>

        {/* 공연 제목 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>{t('prodTitleLabel')}</label>
          <input type="text" value={title} onChange={(e) => handleTitleChange(e.target.value)}
            className={inputClass}
            style={{ ...inputStyle, borderColor: fieldErrors.title ? colors.red : colors.border }}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = fieldErrors.title ? colors.red : colors.border}
            placeholder={t('prodFormTitlePlaceholder')} />
          {fieldErrors.title && <p className="text-xs mt-1" style={{ color: colors.red }}>{fieldErrors.title}</p>}
        </div>

        {/* URL 주소 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('prodFormSlugLabel')} <span style={{ color: colors.red }}>*</span>
          </label>
          <input type="text" value={slug}
            onChange={(e) => {
              const cleaned = e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
              setSlug(cleaned)
            }}
            className={inputClass}
            style={{ ...inputStyle, borderColor: fieldErrors.slug ? colors.red : colors.border }}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = fieldErrors.slug ? colors.red : colors.border}
            placeholder={t('prodFormSlugPlaceholder')} />
          {slug ? (
            <p className="text-xs mt-1" style={{ color: colors.blackLight }}>
              ozkostage.com/productions/<span style={{ color: colors.green }}>{slug}</span>
            </p>
          ) : (
            <p className="text-xs mt-1" style={{ color: colors.blackLight }}>
              {t('prodFormSlugHint')}
            </p>
          )}
          {fieldErrors.slug && <p className="text-xs mt-1" style={{ color: colors.red }}>{fieldErrors.slug}</p>}
        </div>

        {/* 장르 + 상태 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>{t('prodGenreLabel')}</label>
            <input type="text" value={genre} onChange={(e) => setGenre(e.target.value)}
              className={inputClass} style={inputStyle}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border}
              placeholder={t('prodFormGenrePlaceholder')} />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>{t('prodStatusLabel')}</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}
              className={inputClass} style={inputStyle}>
              <option value="upcoming">{t('prodStatusUpcoming')}</option>
              <option value="ongoing">{t('prodStatusOngoing')}</option>
              <option value="completed">{t('prodStatusCompleted')}</option>
            </select>
          </div>
        </div>

        {/* 공연 기간 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>{t('prodStartDate')}</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
              className={inputClass}
              style={{ ...inputStyle, borderColor: fieldErrors.startDate ? colors.red : colors.border }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = fieldErrors.startDate ? colors.red : colors.border} />
            {fieldErrors.startDate && <p className="text-xs mt-1" style={{ color: colors.red }}>{fieldErrors.startDate}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>{t('prodEndDate')}</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
              className={inputClass}
              style={{ ...inputStyle, borderColor: fieldErrors.endDate ? colors.red : colors.border }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = fieldErrors.endDate ? colors.red : colors.border} />
            {fieldErrors.endDate && <p className="text-xs mt-1" style={{ color: colors.red }}>{fieldErrors.endDate}</p>}
          </div>
        </div>

        {/* 회차 관리 */}
        <ScheduleSection hook={scheduleHook} />

        {/* 공연장 이름 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>{t('prodVenueLabel')}</label>
          <input type="text" value={venue} onChange={(e) => setVenue(e.target.value)}
            className={inputClass} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder={t('prodFormVenuePlaceholder')} />
        </div>

        {/* 공연장 주소 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>{t('prodVenueAddress')}</label>
          <input type="text" value={venueAddress} onChange={(e) => setVenueAddress(e.target.value)}
            className={inputClass} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border} />
        </div>

        {/* 티켓 가격 + URL */}
        <div className="rounded-xl border-2 p-4 space-y-3" style={{ borderColor: colors.border }}>
          <div className="font-semibold text-sm" style={{ color: colors.black }}>{t('prodFormTicketPrice')}</div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setTicketPriceOnLink(!ticketPriceOnLink)}
              className="w-10 h-5 rounded-full transition-colors relative flex-shrink-0"
              style={{ backgroundColor: ticketPriceOnLink ? colors.green : colors.border }}>
              <div className="w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all"
                style={{ left: ticketPriceOnLink ? '22px' : '2px' }} />
            </button>
            <span className="text-sm" style={{ color: colors.black }}>{t('prodFormPriceOnLink')}</span>
          </div>
          {!ticketPriceOnLink && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: colors.blackLight }}>{t('prodFormPriceGeneral')}</label>
                <PriceInput value={ticketPrice} onChange={setTicketPrice}
                  className={inputClass} style={inputStyle} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: colors.blackLight }}>{t('prodFormPriceStudent')}</label>
                <PriceInput value={studentPrice} onChange={setStudentPrice}
                  className={inputClass} style={inputStyle} />
              </div>
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: colors.blackLight }}>{t('prodTicketUrl')}</label>
            <input type="url" value={ticketUrl} onChange={(e) => setTicketUrl(e.target.value)}
              className={inputClass} style={inputStyle}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border} />
          </div>
        </div>

        {/* 티켓 QR코드 */}
        <div>
          <label className="block text-sm font-semibold mb-2" style={{ color: colors.black }}>
            {t('prodFormQrLabel')} <span className="font-normal text-xs" style={{ color: colors.blackLight }}>{tCommon('optional')}</span>
          </label>
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0 border-2"
              style={{ borderColor: colors.border, backgroundColor: colors.borderA22 }}>
              {ticketQrUrl ? (
                <Image src={ticketQrUrl} alt={t('prodFormQrAlt')} width={96} height={96} className="object-contain" />
              ) : (
                <span className="text-3xl">📷</span>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <label className="cursor-pointer">
                <span className="inline-block px-4 py-2 rounded-lg text-sm font-medium border-2 transition hover:opacity-70"
                  style={{
                    color: uploadingQr ? colors.blackLight : colors.green,
                    borderColor: uploadingQr ? colors.border : colors.green,
                    cursor: uploadingQr ? 'not-allowed' : 'pointer',
                  }}>
                  {uploadingQr ? t('prodFormQrUploading') : t('prodFormQrPick')}
                </span>
                <input type="file" accept="image/jpeg,image/png,image/webp"
                  className="hidden" disabled={uploadingQr}
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handleQrUpload(f) }} />
              </label>
              <span className="text-xs" style={{ color: colors.blackLight }}>
                {t('prodFormQrHint')}
              </span>
              {ticketQrUrl && (
                <button type="button" onClick={() => setTicketQrUrl('')}
                  className="text-xs hover:underline text-left"
                  style={{ color: colors.red }}>
                  {t('prodFormQrDelete')}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 얼리버드 */}
        <div className="rounded-xl border-2 p-4 space-y-3"
          style={{ borderColor: earlyBirdDeadline ? colors.gold : colors.border }}>
          <div>
            <div className="font-semibold text-sm" style={{ color: colors.black }}>{t('prodEarlyBird')}</div>
            <div className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
              {t('prodEarlyBirdHint')}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: colors.black }}>{t('prodEarlyBirdPrice')}</label>
              <PriceInput value={earlyBirdPrice} onChange={setEarlyBirdPrice}
                className={inputClass} style={inputStyle} focusColor={colors.gold} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: colors.black }}>{t('prodEarlyBirdDeadline')}</label>
              <input type="date" value={earlyBirdDeadline} onChange={(e) => setEarlyBirdDeadline(e.target.value)}
                className={inputClass}
                style={{ ...inputStyle, borderColor: fieldErrors.earlyBirdDeadline ? colors.red : colors.border }}
                onFocus={(e) => e.target.style.borderColor = colors.gold}
                onBlur={(e) => e.target.style.borderColor = fieldErrors.earlyBirdDeadline ? colors.red : colors.border} />
              {fieldErrors.earlyBirdDeadline && <p className="text-xs mt-1" style={{ color: colors.red }}>{fieldErrors.earlyBirdDeadline}</p>}
            </div>
          </div>
          {earlyBirdDeadline && !earlyBirdPrice && (
            <p className="text-xs" style={{ color: colors.red }}>{t('prodEarlyBirdWarn')}</p>
          )}
        </div>

        {/* 공연 시간 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('prodDurationLabel')} <span className="font-normal text-xs" style={{ color: colors.blackLight }}>{t('prodDurationNote')}</span>
          </label>
          <input type="number" value={duration} onChange={(e) => setDuration(e.target.value)}
            className={inputClass} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder={t('prodFormRuntimePlaceholder')} min="1" />
        </div>

        {/* 포스터 업로드 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('prodPosterLabel')} <span className="font-normal text-xs" style={{ color: colors.blackLight }}>{t('prodPosterNote')}</span>
          </label>
          {existingPosterUrl && !posterFile && (
            <div className="mb-2">
              <Image src={existingPosterUrl} alt={t('prodCurrentPoster')}
                width={96} height={128}
                className="object-cover rounded-lg border-2"
                style={{ borderColor: colors.border }} />
              <p className="text-xs mt-1" style={{ color: colors.blackLight }}>{t('prodCurrentPoster')}</p>
            </div>
          )}
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 flex-1 border-2 rounded-lg px-4 py-2.5 cursor-pointer hover:opacity-70 transition"
              style={{ borderColor: colors.border, backgroundColor: colors.background }}>
              <FontAwesomeIcon icon={faPaperclip} className="text-sm" style={{ color: colors.blackLight }} />
              <span className="text-sm" style={{ color: posterFile ? colors.green : colors.blackLight }}>
                {posterFile ? posterFile.name : t('prodFileAttach')}
              </span>
              <input type="file" accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setPosterFile(e.target.files?.[0] || null)}
                className="hidden" />
            </label>
            {posterFile && (
              <button type="button" onClick={() => setPosterFile(null)}
                className="px-2.5 py-2 rounded-lg text-sm border transition hover:opacity-70"
                style={{ color: colors.red, borderColor: colors.red }}>
                ✕
              </button>
            )}
          </div>
        </div>

        {/* 팜플렛 업로드 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('prodPamphletLabel')} <span className="font-normal text-xs" style={{ color: colors.blackLight }}>{t('prodPamphletNote')}</span>
          </label>
          {existingPamphletUrl && !pamphletFile && (
            <div className="mb-2">
              <a href={existingPamphletUrl} target="_blank" rel="noopener noreferrer"
                className="text-xs px-3 py-1 rounded-lg border hover:opacity-70 transition"
                style={{ color: colors.blue, borderColor: colors.blue }}>
                📄 {t('prodCurrentPamphlet')}
              </a>
            </div>
          )}
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 flex-1 border-2 rounded-lg px-4 py-2.5 cursor-pointer hover:opacity-70 transition"
              style={{ borderColor: colors.border, backgroundColor: colors.background }}>
              <FontAwesomeIcon icon={faPaperclip} className="text-sm" style={{ color: colors.blackLight }} />
              <span className="text-sm" style={{ color: pamphletFile ? colors.green : colors.blackLight }}>
                {pamphletFile ? pamphletFile.name : t('prodFileAttach')}
              </span>
              <input type="file" accept="image/jpeg,image/png,application/pdf"
                onChange={(e) => setPamphletFile(e.target.files?.[0] || null)}
                className="hidden" />
            </label>
            {pamphletFile && (
              <button type="button" onClick={() => setPamphletFile(null)}
                className="px-2.5 py-2 rounded-lg text-sm border transition hover:opacity-70"
                style={{ color: colors.red, borderColor: colors.red }}>
                ✕
              </button>
            )}
          </div>
        </div>

        {/* 홍보 영상 URL */}
        <div>
          <label className="block text-sm font-semibold mb-2" style={{ color: colors.black }}>
            {t('prodFormVideoLabel')} <span className="font-normal text-xs" style={{ color: colors.blackLight }}>{t('prodFormVideoHint')}</span>
          </label>
          <div className="space-y-2">
            {promoVideoUrls.map((url, i) => (
              <div key={i} className="flex gap-2">
                <input type="url" value={url}
                  onChange={(e) => {
                    const next = [...promoVideoUrls]
                    next[i] = e.target.value
                    setPromoVideoUrls(next)
                  }}
                  className={inputClass} style={inputStyle}
                  onFocus={(e) => e.target.style.borderColor = colors.green}
                  onBlur={(e) => e.target.style.borderColor = colors.border}
                  placeholder="https://youtube.com/watch?v=... 또는 https://vimeo.com/..." />
                {promoVideoUrls.length > 1 && (
                  <button type="button"
                    onClick={() => setPromoVideoUrls(promoVideoUrls.filter((_, j) => j !== i))}
                    className="px-3 rounded-lg border-2 text-sm font-bold flex-shrink-0 hover:opacity-70 transition"
                    style={{ borderColor: colors.border, color: colors.blackLight }}>
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
          {promoVideoUrls.length < 5 && (
            <button type="button"
              onClick={() => setPromoVideoUrls([...promoVideoUrls, ''])}
              className="mt-2 text-sm font-medium hover:opacity-70 transition"
              style={{ color: colors.green }}>
              {t('prodFormVideoAdd')}
            </button>
          )}
          <p className="text-xs mt-2" style={{ color: colors.blackLight }}>
            {t('prodFormVideoNote')}
          </p>
        </div>

        {/* 공연 소개 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>{t('prodDescLabel')}</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)}
            rows={5} className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition resize-none"
            style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border} />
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
            {loading ? (uploading ? t('prodUploading') : t('prodSubmitting')) : (isEdit ? tCommon('save') : t('prodSubmitBtn'))}
          </button>
          <button type="button" onClick={() => router.back()}
            className="px-6 py-2.5 rounded-lg text-sm font-bold border transition hover:opacity-70"
            style={{ color: colors.black, borderColor: colors.border }}>
            {tCommon('cancel')}
          </button>
        </div>

      </form>

      {children}
    </div>
  )
}
