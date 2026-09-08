'use client'

/**
 * [오디션 공고 폼 - 등록/수정 공용]
 *
 * /dashboard/company/auditions/new 와 /dashboard/company/auditions/[id] 가
 * 같은 필드를 각각 복제하고 있어 이 컴포넌트로 합쳤습니다.
 * (관리자 화면은 별도 폼 없이 이 경로를 그대로 씁니다.)
 *
 * `auditionId` 를 넘기면 수정 모드입니다. 두 화면의 동작 차이는 유지합니다:
 *   - 미래 날짜 검증은 **등록할 때만**. 지난 공고를 수정하는 것은 정상 작업인데
 *     검증에 걸리면 저장이 조용히 실패한다 (공연 폼에서 실제로 겪은 문제).
 *   - 극단 선택 드롭다운(운영자)은 등록에서만. 수정은 공고에 이미 극단이 있다.
 */
import { useState, useEffect, type ReactNode } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'
import { buildAuditionSchema, extractErrors } from '@/lib/validation'
import { LOCATION_VALUES } from '@/lib/locations'
import { useFormValidation } from '@/lib/useFormValidation'

// 오디션과 연결할 공연 선택 드롭다운에 사용할 타입
interface Production {
  id: string
  title: string
}

interface Company {
  id: string
  name: string
}

interface Props {
  heading: string
  subtitle: string
  /** 저장 후 이동할 경로. 운영자/극단 관리자 목록이 다르므로 함수로 받는다 */
  redirectTo: (isSuperAdmin: boolean) => string
  /** 넘기면 수정 모드가 된다 */
  auditionId?: string
  /** 제목 오른쪽 영역 (수정 화면의 삭제 버튼) */
  headerAction?: (ctx: { isSuperAdmin: boolean; title: string; setError: (m: string) => void }) => ReactNode
}

export default function AuditionForm({
  heading,
  subtitle,
  redirectTo,
  auditionId,
  headerAction,
}: Props) {
  const isEdit = Boolean(auditionId)
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const tLoc = useTranslations('locations')
  const tv = useTranslations('validation')
  const [isSuperAdmin, setIsSuperAdmin] = useState(false)
  const [companies, setCompanies] = useState<Company[]>([])
  const [companyId, setCompanyId] = useState<string | null>(null)
  const [productions, setProductions] = useState<Production[]>([])
  const [productionId, setProductionId] = useState('')
  const [title, setTitle] = useState('')
  const [type, setType] = useState('both')
  const [description, setDescription] = useState('')
  const [requirements, setRequirements] = useState('')
  const [deadline, setDeadline] = useState('')
  const [auditionDate, setAuditionDate] = useState('')
  const [contactInfo, setContactInfo] = useState('')
  const [status, setStatus] = useState('open')
  const [isPublished, setIsPublished] = useState(true)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')
  const router = useRouter()
  const [supabase] = useState(createClient)
  const [location, setLocation] = useState('')
  const [locationDetail, setLocationDetail] = useState('')
  const [payInfo, setPayInfo] = useState('')
  const [ageMin, setAgeMin] = useState('')
  const [ageMax, setAgeMax] = useState('')
  const [scheduleNote, setScheduleNote] = useState('')

  const { fieldErrors, validateNow } = useFormValidation(
    { title, description, deadline, auditionDate },
    (v) => {
      // 미래 날짜 요구는 등록할 때만 (아래 주석 참고)
      const r = buildAuditionSchema(tv, { requireFutureDates: !isEdit }).safeParse(v)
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

      // 연결 공연 목록의 기준 극단:
      //  - 수정: 공고가 속한 극단
      //  - 등록(극단 관리자): 내 극단
      //  - 등록(운영자): 아직 없음. 드롭다운에서 고르면 그때 불러온다
      let targetCompanyId: string | null = null

      if (auditionId) {
        // maybeSingle: 0행일 때 .single() 은 406 을 던진다
        const { data: audition } = await supabase
          .from('auditions')
          .select('*')
          .eq('id', auditionId)
          .maybeSingle()

        // 없는 공고(또는 볼 권한이 없는 공고)로 들어오면 빈 폼이 뜨는데,
        // 그대로 저장하면 0행 갱신이라 에러 없이 성공한 것처럼 보인다.
        // 목록으로 내보낸다 (EventForm 과 동일한 처리).
        if (!audition) {
          return router.push(superAdmin
            ? '/dashboard/admin/auditions'
            : '/dashboard/company/auditions')
        }

        targetCompanyId = audition.company_id
        setTitle(audition.title || '')
        setType(audition.type || 'both')
        setDescription(audition.description || '')
        setRequirements(audition.requirements || '')
        setDeadline(audition.deadline || '')
        setAuditionDate(audition.audition_date || '')
        setContactInfo(audition.contact_info || '')
        setLocation(audition.location || '')
        setLocationDetail(audition.location_detail || '')
        setPayInfo(audition.pay_info || '')
        setAgeMin(audition.age_min?.toString() || '')
        setAgeMax(audition.age_max?.toString() || '')
        setScheduleNote(audition.schedule_note || '')
        setStatus(audition.status || 'open')
        setIsPublished(audition.is_published ?? true)
        setProductionId(audition.production_id || '')
      } else if (superAdmin) {
        const { data: companiesData } = await supabase
          .from('companies')
          .select('id, name')
          .order('name', { ascending: true })
        if (companiesData) setCompanies(companiesData)
      } else {
        targetCompanyId = profile.company_id
      }

      setCompanyId(targetCompanyId)

      if (targetCompanyId) {
        const { data: productionsData } = await supabase
          .from('productions')
          .select('id, title')
          .eq('company_id', targetCompanyId)
          .order('created_at', { ascending: false })
        if (productionsData) setProductions(productionsData)
      }

      setFetching(false)
    }
    fetchData()
  }, [auditionId, router, supabase])

  // super_admin이 극단을 선택하면 해당 극단의 공연 목록을 로드
  const handleCompanyChange = async (selectedCompanyId: string) => {
    setCompanyId(selectedCompanyId || null)
    setProductionId('')
    setProductions([])

    if (!selectedCompanyId) return

    const { data: productionsData } = await supabase
      .from('productions')
      .select('id, title')
      .eq('company_id', selectedCompanyId)
      .order('created_at', { ascending: false })

    if (productionsData) setProductions(productionsData)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!validateNow()) {
      // 오류가 위쪽 필드에만 뜨면 버튼이 안 눌린 것처럼 보인다
      setError(tCommon('validationFailed'))
      return
    }

    if (!isEdit && !companyId) {
      setError(isSuperAdmin ? t('formCompanyRequired') : t('audFormNoCompany'))
      return
    }

    setLoading(true)

    const payload = {
      production_id: productionId || null,
      title,
      type,
      description,
      requirements: requirements || null,
      deadline: deadline || null,
      audition_date: auditionDate || null,
      contact_info: contactInfo || null,
      status,
      location: location || null,
      location_detail: locationDetail || null,
      pay_info: payInfo || null,
      age_min: ageMin ? parseInt(ageMin) : null,
      age_max: ageMax ? parseInt(ageMax) : null,
      schedule_note: scheduleNote || null,
      is_published: isPublished,
      updated_at: new Date().toISOString(),
    }

    const { error: saveError } = auditionId
      ? await supabase.from('auditions').update(payload).eq('id', auditionId)
      : await supabase.from('auditions').insert({ ...payload, company_id: companyId! })

    if (saveError) {
      if (saveError.message.includes('row-level security') || saveError.code === '42501') {
        setError(t('audFormRlsError'))
      } else if (saveError.message.includes('violates foreign key')) {
        setError(t('audFormFkError'))
      } else if (saveError.message.includes('not-null')) {
        setError(t('audFormNotNullError'))
      } else {
        setError(t('formSaveFailed') + ': ' + saveError.message)
      }
      setLoading(false)
      return
    }

    router.refresh()
    router.push(redirectTo(isSuperAdmin))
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
        <h1 className="text-2xl font-bold" style={{ color: colors.black }}>
          🎤 {heading}
        </h1>
        {headerAction?.({ isSuperAdmin, title, setError })}
      </div>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {subtitle}
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* super_admin 전용: 극단 선택 (등록할 때만 — 수정은 공고에 이미 극단이 있다) */}
        {isSuperAdmin && !isEdit && (
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('formCompanySelect')} <span className="text-xs font-normal" style={{ color: colors.red }}>*</span>
            </label>
            <select
              value={companyId ?? ''}
              onChange={(e) => handleCompanyChange(e.target.value)}
              className={inputClass}
              style={inputStyle}
            >
              <option value="">{t('formCompanyPlaceholder')}</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* 공개 여부 */}
        <div className="flex items-center gap-3 p-4 rounded-xl border-2" style={{ borderColor: colors.border }}>
          <div className="flex-1">
            <div className="font-semibold text-sm" style={{ color: colors.black }}>{t('audFormPublish')}</div>
            <div className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
              {isEdit ? t('audFormPublishEditHint') : t('audFormPublishHint')}
            </div>
          </div>
          <button type="button" onClick={() => setIsPublished(!isPublished)}
            className="w-12 h-6 rounded-full transition-colors relative"
            style={{ backgroundColor: isPublished ? colors.green : colors.border }}>
            <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all"
              style={{ left: isPublished ? '26px' : '2px' }} />
          </button>
        </div>

        {/* 지역 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('audFormLocation')}
          </label>
          <select value={location} onChange={(e) => setLocation(e.target.value)}
            className={inputClass} style={inputStyle}>
            <option value="">{t('audFormLocationPlaceholder')}</option>
            {LOCATION_VALUES.map((loc) => (
              <option key={loc} value={loc}>
                {tLoc(`names.${loc}` as Parameters<typeof tLoc>[0])}
              </option>
            ))}
          </select>
        </div>

        {/* 세부 지역 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('audFormLocationDetail')} <span className="font-normal text-xs" style={{ color: colors.blackLight }}>{tCommon('optional')}</span>
          </label>
          <input type="text" value={locationDetail} onChange={(e) => setLocationDetail(e.target.value)}
            className={inputClass} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder={t('audFormLocationDetailPlaceholder')} />
        </div>

        {/* 제목 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('audFormTitle')}
          </label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
            style={{ ...inputStyle, borderColor: fieldErrors.title ? colors.red : colors.border }}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = fieldErrors.title ? colors.red : colors.border}
            placeholder={t('audFormTitlePlaceholder')} />
          {fieldErrors.title && <p className="text-xs mt-1" style={{ color: colors.red }}>{fieldErrors.title}</p>}
        </div>

        {/* 모집 유형 + 상태 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('audFormType')}
            </label>
            <select value={type} onChange={(e) => setType(e.target.value)}
              className={inputClass} style={inputStyle}>
              <option value="cast">{t('audListTypeCast')}</option>
              <option value="staff">{t('audListTypeStaff')}</option>
              <option value="both">{t('audListTypeBoth')}</option>
              <option value="extra">{t('audListTypeExtra')}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('audFormStatus')}
            </label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}
              className={inputClass} style={inputStyle}>
              <option value="open">{t('audListStatusOpen')}</option>
              <option value="closed">{t('audListStatusClosed')}</option>
            </select>
          </div>
        </div>

        {/* 연결 공연 */}
        {productions.length > 0 && (
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('audFormLinkedProd')} <span className="font-normal text-xs" style={{ color: colors.blackLight }}>{t('audFormLinkedProdOptional')}</span>
            </label>
            <select value={productionId} onChange={(e) => setProductionId(e.target.value)}
              className={inputClass} style={inputStyle}>
              <option value="">{t('audFormLinkedProdNone')}</option>
              {productions.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
          </div>
        )}

        {/* 급여 / 보수 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('audFormPay')} <span className="font-normal text-xs" style={{ color: colors.blackLight }}>{tCommon('optional')}</span>
          </label>
          <input type="text" value={payInfo} onChange={(e) => setPayInfo(e.target.value)}
            className={inputClass} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder={t('audFormPayPlaceholder')} />
        </div>

        {/* 나이 범위 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('audFormAgeMin')} <span className="font-normal text-xs" style={{ color: colors.blackLight }}>{tCommon('optional')}</span>
            </label>
            <input type="number" min={0} max={120} value={ageMin} onChange={(e) => setAgeMin(e.target.value)}
              className={inputClass} style={inputStyle}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border}
              placeholder={t('audFormAgeMinPlaceholder')} />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('audFormAgeMax')} <span className="font-normal text-xs" style={{ color: colors.blackLight }}>{tCommon('optional')}</span>
            </label>
            <input type="number" min={0} max={120} value={ageMax} onChange={(e) => setAgeMax(e.target.value)}
              className={inputClass} style={inputStyle}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border}
              placeholder={t('audFormAgeMaxPlaceholder')} />
          </div>
        </div>

        {/* 마감일 + 오디션 날짜 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('audFormDeadline')}
            </label>
            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)}
              className={inputClass}
              style={{ ...inputStyle, borderColor: fieldErrors.deadline ? colors.red : colors.border }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = fieldErrors.deadline ? colors.red : colors.border} />
            {fieldErrors.deadline && <p className="text-xs mt-1" style={{ color: colors.red }}>{fieldErrors.deadline}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('audFormAudDate')}
            </label>
            <input type="date" value={auditionDate} onChange={(e) => setAuditionDate(e.target.value)}
              className={inputClass}
              style={{ ...inputStyle, borderColor: fieldErrors.auditionDate ? colors.red : colors.border }}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = fieldErrors.auditionDate ? colors.red : colors.border} />
            {fieldErrors.auditionDate && <p className="text-xs mt-1" style={{ color: colors.red }}>{fieldErrors.auditionDate}</p>}
          </div>
        </div>

        {/* 일정 메모 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('audFormScheduleNote')} <span className="font-normal text-xs" style={{ color: colors.blackLight }}>{t('audFormScheduleNoteHint')}</span>
          </label>
          <textarea value={scheduleNote} onChange={(e) => setScheduleNote(e.target.value)}
            rows={3} className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition resize-none"
            style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder={t('audFormScheduleNotePlaceholder')} />
        </div>

        {/* 공고 내용 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('audFormDesc')}
          </label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)}
            rows={5} className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition resize-none"
            style={{ ...inputStyle, borderColor: fieldErrors.description ? colors.red : colors.border }}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = fieldErrors.description ? colors.red : colors.border}
            placeholder={t('audFormDescPlaceholder')} />
          {fieldErrors.description && <p className="text-xs mt-1" style={{ color: colors.red }}>{fieldErrors.description}</p>}
        </div>

        {/* 지원 자격 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('audFormReq')}
          </label>
          <textarea value={requirements} onChange={(e) => setRequirements(e.target.value)}
            rows={3} className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition resize-none"
            style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder={t('audFormReqPlaceholder')} />
        </div>

        {/* 연락처 */}
        <div>
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('audFormContact')}
          </label>
          <input type="text" value={contactInfo} onChange={(e) => setContactInfo(e.target.value)}
            className={inputClass} style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder={t('audFormContactPlaceholder')} />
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
            {isEdit
              ? (loading ? t('audFormSaving') : tCommon('save'))
              : (loading ? t('audFormSubmitting') : t('audFormSubmitBtn'))}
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
