'use client'

/**
 * [공연 수정 페이지] - /dashboard/company/productions/[id]
 *
 * 폼 본체는 등록 화면과 같으므로 ProductionForm 에 있습니다(productionId 를 넘기면 수정 모드).
 * 이 파일에는 수정 화면에만 있는 것 — 삭제와 출연진 관리 — 만 남습니다.
 */
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useParams } from 'next/navigation'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'
import { useMembers } from '../_hooks/useMembers'
import MemberSection from './_components/MemberSection'
import ProductionForm from '../_components/ProductionForm'

export default function EditProductionPage() {
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const [title, setTitle] = useState('')
  const [userRole, setUserRole] = useState('')
  const [error, setError] = useState('')
  const [fetching, setFetching] = useState(true)

  const router = useRouter()
  const params = useParams()
  const supabase = createClient()
  const id = params.id as string
  const memberHook = useMembers(id)

  // 삭제 확인 문구와 이동 경로에 필요한 것만 미리 읽는다. 나머지 필드는 폼이 직접 불러온다.
  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('users').select('role').eq('id', user.id).single()
        if (profile) setUserRole(profile.role)
      }

      const { data } = await supabase
        .from('productions').select('title').eq('id', id).single()
      if (data) setTitle(data.title || '')

      const { data: membersData } = await supabase
        .from('production_members')
        .select('id, user_id, role_in_production, member_type, character_name, users ( id, name )')
        .eq('production_id', id)
        .order('member_type', { ascending: true })
      if (membersData) memberHook.setMembers(membersData as never)

      setFetching(false)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const listPath = userRole === 'super_admin'
    ? '/dashboard/admin/productions'
    : '/dashboard/company/productions'

  const handleDelete = async () => {
    if (!confirm(`"${title}" ${t('prodDeleteConfirm')}`)) return

    // 관련 데이터 조회
    const [
      { data: schedules },
      { data: members },
      { data: bookmarkList },
      { data: reviewList },
      { data: auditions },
    ] = await Promise.all([
      supabase.from('performance_schedules').select('id', { count: 'exact' }).eq('production_id', id),
      supabase.from('production_members').select('id', { count: 'exact' }).eq('production_id', id),
      supabase.from('bookmarks').select('id', { count: 'exact' }).eq('production_id', id),
      supabase.from('reviews').select('id', { count: 'exact' }).eq('production_id', id),
      supabase.from('auditions').select('id').eq('production_id', id),
    ])

    const auditionIds = auditions?.map(a => a.id) ?? []
    const { data: applications } = auditionIds.length > 0
      ? await supabase.from('audition_applications').select('id', { count: 'exact' }).in('audition_id', auditionIds)
      : { data: [] }

    // 연관 데이터가 있으면 2차 경고
    const warnings: string[] = []
    if ((schedules?.length ?? 0) > 0) warnings.push(t('prodDeleteSchedules', { count: schedules!.length }))
    if ((members?.length ?? 0) > 0) warnings.push(t('prodDeleteMembers', { count: members!.length }))
    if ((bookmarkList?.length ?? 0) > 0) warnings.push(t('prodDeleteBookmarks', { count: bookmarkList!.length }))
    if ((reviewList?.length ?? 0) > 0) warnings.push(t('prodDeleteReviews', { count: reviewList!.length }))
    if ((auditions?.length ?? 0) > 0) warnings.push(t('prodDeleteAuditions', { count: auditions!.length }))
    if ((applications?.length ?? 0) > 0) warnings.push(t('prodDeleteApplications', { count: applications!.length }))

    if (warnings.length > 0) {
      const confirmed = confirm(
        t('prodDeleteRelated', { items: warnings.join('\n') })
      )
      if (!confirmed) return
    }

    // 관련 데이터 먼저 삭제 (FK 제약 해제)
    await supabase.from('performance_schedules').delete().eq('production_id', id)
    await supabase.from('production_members').delete().eq('production_id', id)
    await supabase.from('bookmarks').delete().eq('production_id', id)
    await supabase.from('reviews').delete().eq('production_id', id)
    if (auditionIds.length > 0) {
      await supabase.from('audition_applications').delete().in('audition_id', auditionIds)
      await supabase.from('audition_comments').delete().in('audition_id', auditionIds)
      await supabase.from('auditions').delete().eq('production_id', id)
    }
    const { error: deleteError } = await supabase.from('productions').delete().eq('id', id)
    if (deleteError) { setError(t('prodDeleteError') + deleteError.message); return }
    router.push(listPath)
    router.refresh()
  }


  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <p style={{ color: colors.blackLight }}>{tCommon('loading')}</p>
      </div>
    )
  }

  return (
    <>
      {error && (
        <div className="max-w-2xl mb-4 rounded-lg px-4 py-3 border"
          style={{ backgroundColor: colors.red + '11', borderColor: colors.red }}>
          <p className="text-sm" style={{ color: colors.red }}>{error}</p>
        </div>
      )}
      <ProductionForm
        heading={t('prodEditTitle')}
        redirectTo={`${listPath}?saved=1`}
        productionId={id}
        headerAction={
          <button onClick={handleDelete}
            className="px-4 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
            style={{ backgroundColor: colors.red }}>
            {tCommon('delete')}
          </button>
        }
      >
        <MemberSection hook={memberHook} />
      </ProductionForm>
    </>
  )
}
