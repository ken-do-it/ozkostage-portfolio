'use client'

/**
 * [이벤트 폼 - 등록/수정 공용]
 *
 * /dashboard/company/events/new 와 /dashboard/company/events/[id] 가
 * 같은 필드를 각각 복제하고 있어 이 컴포넌트로 합쳤습니다.
 * (관리자 이벤트 목록도 수정은 이 경로로 넘어옵니다.)
 *
 * `eventId` 를 넘기면 수정 모드입니다. 검증 규칙은 양쪽이 원래 같았으므로
 * 조건 분기 없이 그대로 씁니다. 다른 점은 버튼 문구와 소속 극단 확인뿐입니다.
 */
import { useState, useEffect } from 'react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'
import { buildEventSchema, extractErrors } from '@/lib/validation'
import PriceInput from '@/components/PriceInput'
import { LOCATION_VALUES } from '@/lib/locations'
import { useFormValidation } from '@/lib/useFormValidation'
import { OTHER_HOST } from '@/lib/eventHost'

interface Company {
  id: string
  name: string
}

interface Props {
  heading: string
  subtitle: string
  /** 넘기면 수정 모드가 된다 */
  eventId?: string
}

export default function EventForm({ heading, subtitle, eventId }: Props) {
  const isEdit = Boolean(eventId)
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const tLoc = useTranslations('locations')
  const tv = useTranslations('validation')
  const [isSuperAdmin, setIsSuperAdmin] = useState(false)
  const [companies, setCompanies] = useState<Company[]>([])
  const [companyId, setCompanyId] = useState<string | null>(null)
  /** 운영자 전용 드롭다운 값 — 극단 id 또는 OTHER_HOST */
  const [hostSelect, setHostSelect] = useState('')
  const [hostName, setHostName] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [eventTime, setEventTime] = useState('')
  const [eventEndTime, setEventEndTime] = useState('')
  const [location, setLocation] = useState('')
  const [venue, setVenue] = useState('')
  const [venueAddress, setVenueAddress] = useState('')
  const [fee, setFee] = useState('')
  const [capacity, setCapacity] = useState('')
  const [registrationUrl, setRegistrationUrl] = useState('')
  const [isPublished, setIsPublished] = useState(true)
  /** 새로 고른 포스터 파일. 없으면 기존 것을 그대로 둔다 */
  const [posterFile, setPosterFile] = useState<File | null>(null)
  const [existingPosterUrl, setExistingPosterUrl] = useState<string | null>(null)
  /** 기존 포스터를 지우기로 한 상태 (교체가 아니라 삭제) */
  const [posterCleared, setPosterCleared] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [noCompany, setNoCompany] = useState(false)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const router = useRouter()
  const [supabase] = useState(createClient)

  const { fieldErrors, validateNow } = useFormValidation(
    { title, eventDate },
    (v) => {
      const r = buildEventSchema(tv).safeParse(v)
      return r.success ? {} : extractErrors(r.error)
    },
  )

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

      const superAdmin = profile.role === 'super_admin'
      setIsSuperAdmin(superAdmin)
      setCompanyId(profile.company_id)

      if (!superAdmin && !profile.company_id) {
        setNoCompany(true)
        setFetching(false)
        return
      }

      if (superAdmin) {
        // 운영자는 소속 극단이 없으므로 주최자를 직접 고른다 (오디션 폼과 동일).
        // 수정할 때도 주최 극단을 바꿀 수 있어야 하므로 목록은 항상 불러온다.
        const { data: companiesData } = await supabase
          .from('companies')
          .select('id, name')
          .order('name', { ascending: true })
        if (companiesData) setCompanies(companiesData)
      }

      if (!eventId) {
        if (!superAdmin && !profile.company_id) {
          setNoCompany(true)
        }
        setFetching(false)
        return
      }

      // 극단 관리자는 자기 극단 이벤트만. 운영자는 소속 극단이 없으므로 조건을 걸면
      // 관리자 목록에서 넘어온 이벤트를 못 찾고 튕긴다.
      let query = supabase.from('events').select('*').eq('id', eventId)
      if (!superAdmin) query = query.eq('company_id', profile.company_id!)

      const { data: ev } = await query.maybeSingle()

      if (!ev) return router.push('/dashboard/company/events')

      // 극단이 없는 이벤트(외부 주최)는 드롭다운에서 '기타'로 잡힌다
      setHostSelect(ev.company_id ?? OTHER_HOST)
      setHostName(ev.host_name ?? '')
      setTitle(ev.title)
      setDescription(ev.description ?? '')
      setEventDate(ev.event_date)
      setEventTime(ev.event_time?.slice(0, 5) ?? '')
      setEventEndTime(ev.event_end_time?.slice(0, 5) ?? '')
      setLocation(ev.location ?? '')
      setVenue(ev.venue ?? '')
      setVenueAddress(ev.venue_address ?? '')
      setFee(ev.fee ?? '')
      setCapacity(ev.capacity ? String(ev.capacity) : '')
      setRegistrationUrl(ev.registration_url ?? '')
      setIsPublished(ev.is_published)
      setExistingPosterUrl(ev.image_url ?? null)
      setFetching(false)
    }
    fetchData()
  }, [eventId, router, supabase])

  /** 포스터를 events 버킷에 올리고 공개 URL 을 돌려준다 */
  const uploadPoster = async (file: File): Promise<string> => {
    const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']
    if (!ALLOWED.includes(file.type)) throw new Error(t('prodFormImageTypeError'))
    // 버킷 자체에도 10MB 제한이 걸려 있지만, 다 올린 뒤 거부당하면 기다린 시간이 아깝다
    if (file.size > 10 * 1024 * 1024) throw new Error(t('eventFormPosterTooLarge'))

    const assetCompanyId = isSuperAdmin
      ? (hostSelect === OTHER_HOST ? 'external' : hostSelect)
      : companyId
    if (!assetCompanyId) throw new Error(t('eventFormNoCompany'))
    const fileExt = file.name.split('.').pop()
    const fileName = `posters/${assetCompanyId}/${Date.now()}.${fileExt}`
    const { error: uploadError } = await supabase.storage.from('events').upload(fileName, file)
    if (uploadError) throw uploadError
    const { data: { publicUrl } } = supabase.storage.from('events').getPublicUrl(fileName)
    return publicUrl
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!validateNow()) {
      // 오류가 위쪽 필드에만 뜨면 버튼이 안 눌린 것처럼 보인다
      setError(tCommon('validationFailed'))
      return
    }

    if (isSuperAdmin ? !hostSelect : !companyId) {
      setError(isSuperAdmin ? t('formCompanyRequired') : t('eventFormNoCompany'))
      return
    }

    // 종료 시간만 있고 시작 시간이 없으면 표시할 방법이 없다
    if (eventEndTime && !eventTime) {
      setError(t('eventFormEndWithoutStart'))
      return
    }
    if (eventTime && eventEndTime && eventEndTime <= eventTime) {
      setError(t('eventFormEndBeforeStart'))
      return
    }

    setLoading(true)

    // 수정 모드에서 파일을 새로 고르지 않으면 기존 것을 유지한다.
    // '지우기'를 누른 경우에만 null 로 덮어쓴다.
    let posterUrl: string | null = posterCleared ? null : existingPosterUrl
    if (posterFile) {
      setUploading(true)
      try {
        posterUrl = await uploadPoster(posterFile)
      } catch (err) {
        setError(t('eventFormPosterError') + ': ' + (err instanceof Error ? err.message : String(err)))
        setUploading(false)
        setLoading(false)
        return
      }
      setUploading(false)
    }

    const base = {
      title,
      description: description || null,
      event_date: eventDate,
      event_time: eventTime || null,
      event_end_time: eventEndTime || null,
      location: location || null,
      venue: venue || null,
      venue_address: venueAddress || null,
      fee: fee || null,
      capacity: capacity ? parseInt(capacity) : null,
      registration_url: registrationUrl || null,
      image_url: posterUrl,
      is_published: isPublished,
    }

    // 주최자는 운영자만 정한다. 극단 관리자에게 열어주면 자기 이벤트를 남의 극단으로
    // 옮길 수 있으므로, 극단 관리자의 payload 에는 아예 넣지 않는다.
    const isOtherHost = hostSelect === OTHER_HOST
    const payload = isSuperAdmin
      ? {
          ...base,
          company_id: isOtherHost ? null : hostSelect,
          host_name: isOtherHost ? (hostName.trim() || null) : null,
        }
      : base

    // RLS 에 막힌 UPDATE 는 오류 없이 0행을 돌려준다. 저장됐는지 되읽어 확인한다.
    const { data: saved, error: saveError } = eventId
      ? await supabase.from('events').update(payload).eq('id', eventId).select('id')
      : await supabase.from('events')
          .insert(isSuperAdmin ? payload : { ...payload, company_id: companyId })
          .select('id')

    if (saveError) {
      setError(t('formSaveFailed') + ': ' + saveError.message)
      setLoading(false)
      return
    }

    if (!saved || saved.length === 0) {
      setError(t('formSaveBlocked'))
      setLoading(false)
      return
    }

    router.refresh()
    router.push(isSuperAdmin ? '/dashboard/admin/events?saved=1' : '/dashboard/company/events?saved=1')
  }

  const handleDelete = async () => {
    if (!eventId) return
    if (!confirm(t('eventDeleteConfirm'))) return

    setError('')
    setDeleting(true)

    // 저장과 같은 이유로 삭제도 되읽어 확인한다 (RLS 차단은 조용히 0행이다)
    const { data: removed, error: deleteError } = await supabase
      .from('events').delete().eq('id', eventId).select('id')

    if (deleteError) {
      setError(t('eventDeleteFailed') + ': ' + deleteError.message)
      setDeleting(false)
      return
    }

    if (!removed || removed.length === 0) {
      setError(t('formSaveBlocked'))
      setDeleting(false)
      return
    }

    router.refresh()
    router.push(isSuperAdmin ? '/dashboard/admin/events' : '/dashboard/company/events')
  }

  const inputStyle = { borderColor: colors.border, color: colors.black, backgroundColor: colors.background }
  const inputClass = "w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"

  if (fetching) return (
    <div className="flex items-center justify-center h-64">
      <p style={{ color: colors.blackLight }}>{tCommon('loading')}</p>
    </div>
  )

  if (noCompany) return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6" style={{ color: colors.black }}>🎪 {heading}</h1>
      <div className="rounded-xl border-2 p-6" style={{ borderColor: colors.red, backgroundColor: colors.red + '11' }}>
        <p className="font-bold mb-1" style={{ color: colors.red }}>{t('evtFormNoCompanyTitle')}</p>
        <p className="text-sm" style={{ color: colors.blackLight }}>
          {t('evtFormNoCompanyDesc')}
        </p>
      </div>
    </div>
  )

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-2" style={{ color: colors.black }}>
        🎪 {heading}
      </h1>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {subtitle}
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* super_admin 전용: 주최자 선택.
            극단 관리자에게 열어주면 자기 이벤트를 남의 극단으로 옮길 수 있으므로
            운영자에게만 보인다. 수정할 때도 바꿀 수 있다. */}
        {isSuperAdmin && (
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('formCompanySelect')} <span className="text-xs font-normal" style={{ color: colors.red }}>*</span>
            </label>
            <select
              value={hostSelect}
              onChange={(e) => setHostSelect(e.target.value)}
              className={inputClass}
              style={inputStyle}
            >
              <option value="">{t('formCompanyPlaceholder')}</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
              <option value={OTHER_HOST}>{t('formCompanyOther')}</option>
            </select>

            {/* 극단이 아닌 주최자 — 비워두면 주최자를 아예 표시하지 않는다 */}
            {hostSelect === OTHER_HOST && (
              <div className="mt-2">
                <input type="text" value={hostName} onChange={(e) => setHostName(e.target.value)}
                  className={inputClass} style={inputStyle}
                  onFocus={(e) => e.target.style.borderColor = colors.green}
                  onBlur={(e) => e.target.style.borderColor = colors.border}
                  placeholder={t('eventFormHostPlaceholder')} />
                <p className="text-xs mt-1" style={{ color: colors.blackLight }}>
                  {t('eventFormHostHint')}
                </p>
              </div>
            )}
          </div>
        )}

        {/* 공개 여부 */}
        <div className="flex items-center gap-3 p-4 rounded-xl border-2" style={{ borderColor: colors.border }}>
          <div className="flex-1">
            <div className="font-semibold text-sm" style={{ color: colors.black }}>{t('eventFormPublish')}</div>
            <div className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
              {t('eventFormPublishHint')}
            </div>
          </div>
          <button type="button" onClick={() => setIsPublished(!isPublished)}
            className="w-12 h-6 rounded-full transition-colors relative"
            style={{ backgroundColor: isPublished ? colors.green : colors.border }}>
            <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all"
              style={{ left: isPublished ? '26px' : '2px' }} />
          </button>
        </div>

        {/* 제목 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('eventFormTitle')}
          </label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
            style={{ ...inputStyle, borderColor: fieldErrors.title ? colors.red : colors.border }}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = fieldErrors.title ? colors.red : colors.border}
            placeholder={t('eventFormTitlePlaceholder')} />
          {fieldErrors.title && <p className="text-xs mt-1" style={{ color: colors.red }}>{fieldErrors.title}</p>}
        </div>

        {/* 날짜 + 시작/종료 시간 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('eventFormDate')}
            </label>
            <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)}
              className={inputClass}
              style={{ ...inputStyle, borderColor: fieldErrors.eventDate ? colors.red : colors.border }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = fieldErrors.eventDate ? colors.red : colors.border} />
            {fieldErrors.eventDate && <p className="text-xs mt-1" style={{ color: colors.red }}>{fieldErrors.eventDate}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('eventFormTime')} <span className="font-normal text-xs" style={{ color: colors.blackLight }}>{tCommon('optional')}</span>
            </label>
            <input type="time" value={eventTime} onChange={(e) => setEventTime(e.target.value)}
              className={inputClass} style={inputStyle}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border} />
          </div>
          {/* 하루짜리 행사는 시작~종료를 같이 보여준다. 비우면 지금처럼 시작만 나온다. */}
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('eventFormEndTime')} <span className="font-normal text-xs" style={{ color: colors.blackLight }}>{tCommon('optional')}</span>
            </label>
            <input type="time" value={eventEndTime} onChange={(e) => setEventEndTime(e.target.value)}
              className={inputClass} style={inputStyle}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border} />
          </div>
        </div>

        {/* 지역 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('eventFormLocation')}
          </label>
          <select value={location} onChange={(e) => setLocation(e.target.value)}
            className={inputClass} style={inputStyle}>
            <option value="">{t('eventFormLocationPlaceholder')}</option>
            {LOCATION_VALUES.map((loc) => (
              <option key={loc} value={loc}>
                {tLoc(`names.${loc}` as Parameters<typeof tLoc>[0])}
              </option>
            ))}
          </select>
        </div>

        {/* 장소명 + 주소 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('eventFormVenue')}
          </label>
          <input type="text" value={venue} onChange={(e) => setVenue(e.target.value)}
            className={inputClass} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder={t('eventFormVenuePlaceholder')} />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('eventFormVenueAddress')}
          </label>
          <input type="text" value={venueAddress} onChange={(e) => setVenueAddress(e.target.value)}
            className={inputClass} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border} />
        </div>

        {/* 참가비 + 정원 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('eventFormFee')}
            </label>
            <PriceInput value={fee} onChange={setFee}
              className={inputClass} style={inputStyle} />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('eventFormCapacity')}
            </label>
            <input type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)}
              className={inputClass} style={inputStyle}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border}
              placeholder={t('eventFormCapacityPlaceholder')} min="1" />
          </div>
        </div>

        {/* 신청 링크 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('eventFormRegUrl')}
          </label>
          <input type="url" value={registrationUrl} onChange={(e) => setRegistrationUrl(e.target.value)}
            className={inputClass} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder={t('eventFormRegUrlPlaceholder')} />
        </div>

        {/* 이벤트 소개 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('eventFormDesc')}
          </label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)}
            rows={5} className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition resize-none"
            style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder={t('eventFormDescPlaceholder')} />
        </div>

        {/* 포스터 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('eventFormPoster')} <span className="font-normal text-xs" style={{ color: colors.blackLight }}>{t('prodPosterNote')}</span>
          </label>

          {existingPosterUrl && !posterFile && !posterCleared && (
            <div className="mb-2">
              <Image src={existingPosterUrl} alt={t('eventFormPosterCurrent')}
                width={96} height={128}
                className="object-cover rounded-lg border-2"
                style={{ borderColor: colors.border }} />
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs" style={{ color: colors.blackLight }}>{t('eventFormPosterCurrent')}</span>
                <button type="button" onClick={() => setPosterCleared(true)}
                  className="text-xs hover:opacity-70 transition" style={{ color: colors.red }}>
                  {tCommon('delete')}
                </button>
              </div>
            </div>
          )}

          {/* 지우기는 저장할 때 반영된다 — 잘못 눌렀으면 되돌릴 수 있어야 한다 */}
          {posterCleared && !posterFile && (
            <p className="text-xs mb-2" style={{ color: colors.red }}>
              {t('eventFormPosterWillRemove')}{' '}
              <button type="button" onClick={() => setPosterCleared(false)}
                className="underline hover:opacity-70 transition" style={{ color: colors.blue }}>
                {t('eventFormPosterUndo')}
              </button>
            </p>
          )}

          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 flex-1 border-2 rounded-lg px-4 py-2.5 cursor-pointer hover:opacity-70 transition"
              style={{ borderColor: colors.border, backgroundColor: colors.background }}>
              <span className="text-sm" style={{ color: colors.blackLight }}>📎</span>
              <span className="text-sm truncate" style={{ color: posterFile ? colors.green : colors.blackLight }}>
                {posterFile ? posterFile.name : t('eventFormPosterPick')}
              </span>
              <input type="file" accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  setPosterFile(e.target.files?.[0] || null)
                  setPosterCleared(false)
                }}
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
            {uploading
              ? t('prodUploading')
              : isEdit
                ? (loading ? t('eventFormSaving') : t('eventFormSaveBtn'))
                : (loading ? t('eventFormSubmitting') : t('eventFormSubmitBtn'))}
          </button>
          <button type="button" onClick={() => router.back()}
            className="px-6 py-2.5 rounded-lg text-sm font-bold border transition hover:opacity-70"
            style={{ color: colors.black, borderColor: colors.border }}>
            {tCommon('cancel')}
          </button>

          {/* 삭제는 수정 화면에서만. 저장 버튼과 붙어 있으면 잘못 누르므로 오른쪽 끝에 둔다 */}
          {isEdit && (
            <button type="button" onClick={handleDelete} disabled={deleting || loading}
              className="ml-auto px-6 py-2.5 rounded-lg text-sm font-bold border transition hover:opacity-70"
              style={{ color: colors.red, borderColor: colors.red }}>
              {deleting ? tCommon('deleting') : tCommon('delete')}
            </button>
          )}
        </div>

      </form>
    </div>
  )
}
