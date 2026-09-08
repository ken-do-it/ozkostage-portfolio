'use client'

/**
 * [관리자 - 유저 역할 변경 페이지] - /dashboard/admin/users/[id]
 *
 * super_admin이 특정 유저의 역할(권한 등급)을 변경하는 페이지입니다.
 * - 4가지 역할 중 선택: 회원 / 아티스트 / 극단관리자 / 운영자
 * - company_admin 선택 시 소속 극단을 반드시 지정해야 함
 * - 다른 역할 선택 시 소속 극단은 자동으로 null로 초기화됨
 * - 변경 성공 시 1초 후 유저 목록으로 이동
 */
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useParams } from 'next/navigation'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'

// 극단 선택 드롭다운에 사용할 타입
interface Company {
  id: string
  name: string
}

export default function EditUserPage() {
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('')
  const [companyId, setCompanyId] = useState<string | null>(null)
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')
  const router = useRouter()
  const params = useParams()
  const [supabase] = useState(createClient)
  const id = params.id as string

  useEffect(() => {
    const fetchData = async () => {
      const [{ data: userData }, { data: companiesData }] = await Promise.all([
        supabase.from('users').select('*').eq('id', id).single(),
        supabase.from('companies').select('id, name').eq('is_active', true),
      ])

      if (userData) {
        setName(userData.name || '')
        setEmail(userData.email || '')
        setRole(userData.role || 'user')
        setCompanyId(userData.company_id || null)
      }
      if (companiesData) setCompanies(companiesData)
      setFetching(false)
    }
    fetchData()
  }, [id, supabase])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // company_admin인데 극단 선택 안 한 경우
    if (role === 'company_admin' && !companyId) {
      setError(t('adminCompanyRequired'))
      setLoading(false)
      return
    }

    const { error: updateError } = await supabase
      .from('users')
      .update({
        role,
        company_id: role === 'company_admin' ? companyId : null,
      })
      .eq('id', id)

    if (updateError) {
      setError(t('adminUserChangeError') + ': ' + updateError.message)
      setLoading(false)
      return
    }

    setLoading(false)
    router.push('/dashboard/admin/users?saved=1')
  }

  const roles = [
    {
      value: 'user',
      label: t('adminRoleUserLabel'),
      desc: t('adminRoleUserDesc'),
      color: colors.blackLight,
      icon: '⚪'
    },
    {
      value: 'artist',
      label: t('adminRoleArtistLabel'),
      desc: t('adminRoleArtistDesc'),
      color: colors.green,
      icon: '🟢'
    },
    {
      value: 'company_admin',
      label: t('adminRoleManagerLabel'),
      desc: t('adminRoleManagerDesc'),
      color: colors.blue,
      icon: '🔵'
    },
    {
      value: 'super_admin',
      label: t('adminRoleAdminLabel'),
      desc: t('adminRoleAdminDesc'),
      color: colors.red,
      icon: '🔴'
    },
  ]

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <p style={{ color: colors.blackLight }}>{tCommon('loading')}</p>
      </div>
    )
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-2" style={{ color: colors.black }}>
        👤 {t('adminUserEditTitle')}
      </h1>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {t('adminUserEditSubtitle')}
      </p>

      {/* 유저 정보 카드 */}
      <div className="flex items-center gap-4 p-4 rounded-xl border-2 mb-8"
        style={{ borderColor: colors.border }}>
        <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
          style={{ backgroundColor: colors.green }}>
          {name.charAt(0)}
        </div>
        <div>
          <div className="font-bold" style={{ color: colors.black }}>{name}</div>
          <div className="text-sm" style={{ color: colors.blackLight }}>{email}</div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* 등급 선택 */}
        <div>
          <label className="block text-sm font-semibold mb-3" style={{ color: colors.black }}>
            {t('adminRoleSelect')}
          </label>
          <div className="space-y-2">
            {roles.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRole(r.value)}
                className="w-full flex items-center gap-4 p-4 rounded-xl border-2 transition text-left"
                style={{
                  borderColor: role === r.value ? r.color : colors.border,
                  backgroundColor: role === r.value ? r.color + '11' : colors.background,
                }}>
                <span className="text-lg">{r.icon}</span>
                <div className="flex-1">
                  <div className="font-semibold text-sm" style={{ color: colors.black }}>
                    {r.label}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
                    {r.desc}
                  </div>
                </div>
                {role === r.value && (
                  <span className="text-xs px-2 py-0.5 rounded-full text-white"
                    style={{ backgroundColor: r.color }}>
                    {t('adminSelected')}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* 극단 선택 (company_admin일 때만 표시) */}
        {role === 'company_admin' && (
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('adminCompanySelect')}
            </label>
            <select
              value={companyId || ''}
              onChange={(e) => setCompanyId(e.target.value || null)}
              className="w-full border-2 rounded-lg px-4 py-2.5 text-sm focus:outline-none transition"
              style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}>
              <option value="">{t('adminCompanyPlaceholder')}</option>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {error && (
          <div className="rounded-lg px-4 py-3 border"
            style={{ backgroundColor: colors.red + '11', borderColor: colors.red }}>
            <p className="text-sm" style={{ color: colors.red }}>{error}</p>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
            style={{ backgroundColor: loading ? colors.blackLight : colors.green }}>
            {loading ? t('adminChanging') : t('adminChangeBtn')}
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
