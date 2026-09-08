'use client'

/**
 * [관리자 지역 관리] - /dashboard/admin/cities
 * super_admin만 접근 가능. 도시 추가/삭제.
 */
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'

const STATES = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'ACT', 'TAS', 'NT']

interface City {
  id: string
  name: string
  slug: string
  state: string | null
  created_at: string | null
}

export default function AdminCitiesPage() {
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const [cities, setCities] = useState<City[]>([])
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [state, setState] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const router = useRouter()
  const supabase = createClient()

  const fetchCities = async () => {
    const { data } = await supabase
      .from('cities')
      .select('*')
      .order('name', { ascending: true })
    setCities(data ?? [])
  }

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return router.push('/login')

      const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single()

      if (profile?.role !== 'super_admin') return router.push('/dashboard')

      await fetchCities()
      setFetching(false)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 도시명 → slug 자동 생성
  const handleNameChange = (val: string) => {
    setName(val)
    setSlug(val.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''))
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !slug.trim()) return
    setLoading(true)
    setError('')
    setSuccess('')

    const { error: insertError } = await supabase
      .from('cities')
      .insert({ name: name.trim(), slug: slug.trim(), state: state || null })

    if (insertError) {
      setError('추가 실패: ' + (insertError.message.includes('unique') ? t('adminCityDuplicate') : insertError.message))
      setLoading(false)
      return
    }

    setName('')
    setSlug('')
    setState('')
    setSuccess(t('adminCityAdded'))
    setTimeout(() => setSuccess(''), 3000)
    await fetchCities()
    setLoading(false)
  }

  const handleDelete = async (id: string, cityName: string) => {
    if (!confirm(t('adminCityDeleteConfirm', { name: cityName }))) return

    const { error: deleteError } = await supabase
      .from('cities')
      .delete()
      .eq('id', id)

    if (deleteError) {
      setError(t('adminCityDeleteError') + ': ' + deleteError.message)
      return
    }

    await fetchCities()
  }

  const inputStyle = {
    borderColor: colors.border,
    color: colors.black,
    backgroundColor: colors.background,
  }

  if (fetching) return (
    <div className="flex items-center justify-center h-64">
      <p style={{ color: colors.blackLight }}>{tCommon('loading')}</p>
    </div>
  )

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-1" style={{ color: colors.black }}>📍 {t('adminCityTitle')}</h1>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>{t('adminCitySubtitle')}</p>

      {/* 추가 폼 */}
      <form onSubmit={handleAdd} className="rounded-xl border-2 p-6 mb-8"
        style={{ borderColor: colors.border }}>
        <h2 className="font-bold mb-4" style={{ color: colors.black }}>{t('adminCityAddTitle')}</h2>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('adminCityName')}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="w-full border-2 rounded-lg px-3 py-2 text-sm focus:outline-none"
              style={inputStyle}
              onFocus={(e) => e.target.style.borderColor = colors.green}
              onBlur={(e) => e.target.style.borderColor = colors.border}
              placeholder="Sydney"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
              {t('adminCityState')}
            </label>
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full border-2 rounded-lg px-3 py-2 text-sm focus:outline-none"
              style={inputStyle}
              onFocus={(e) => (e.target as HTMLSelectElement).style.borderColor = colors.green}
              onBlur={(e) => (e.target as HTMLSelectElement).style.borderColor = colors.border}
            >
              <option value="">{t('adminCityStateNone')}</option>
              {STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-5">
          <label className="block text-sm font-semibold mb-1" style={{ color: colors.black }}>
            {t('adminCitySlug')}
          </label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-full border-2 rounded-lg px-3 py-2 text-sm focus:outline-none font-mono"
            style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = colors.green}
            onBlur={(e) => e.target.style.borderColor = colors.border}
            placeholder="sydney"
            required
          />
          <p className="text-xs mt-1" style={{ color: colors.blackLight }}>
            /locations/{slug || 'sydney'} {t('adminCitySlugPreview')}
          </p>
        </div>

        {error && (
          <div className="rounded-lg px-4 py-3 border mb-4"
            style={{ backgroundColor: colors.red + '11', borderColor: colors.red }}>
            <p className="text-sm" style={{ color: colors.red }}>{error}</p>
          </div>
        )}
        {success && (
          <div className="rounded-lg px-4 py-3 border mb-4"
            style={{ backgroundColor: colors.green + '11', borderColor: colors.green }}>
            <p className="text-sm" style={{ color: colors.green }}>✅ {success}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
          style={{ backgroundColor: loading ? colors.blackLight : colors.green }}>
          {loading ? t('adminCityAdding') : t('adminCityAdd')}
        </button>
      </form>

      {/* 지역 목록 */}
      <div className="rounded-xl border-2 overflow-hidden" style={{ borderColor: colors.border }}>
        <div className="px-5 py-4 border-b font-bold text-sm" style={{ borderColor: colors.border, color: colors.black }}>
          {t('adminCityList', { count: cities.length })}
        </div>
        {cities.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm" style={{ color: colors.blackLight }}>
            {t('adminCityEmpty')}
          </div>
        ) : (
          cities.map((city) => (
            <div key={city.id}
              className="flex items-center justify-between px-5 py-4 border-b last:border-0"
              style={{ borderColor: colors.border }}>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm" style={{ color: colors.black }}>📍 {city.name}</span>
                  {city.state && (
                    <span className="text-xs px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: colors.border, color: colors.blackLight }}>
                      {city.state}
                    </span>
                  )}
                </div>
                <p className="text-xs mt-0.5 font-mono" style={{ color: colors.blackLight }}>
                  /locations/{city.slug}
                </p>
              </div>
              <button
                onClick={() => handleDelete(city.id, city.name)}
                className="text-xs px-3 py-1.5 rounded-lg border transition hover:opacity-70"
                style={{ color: colors.red, borderColor: colors.red }}>
                {tCommon('delete')}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
