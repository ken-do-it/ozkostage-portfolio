'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export type DeleteAuditionResult = {
  error?: string
}

export async function deleteAudition(id: string): Promise<DeleteAuditionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: '로그인이 필요합니다.' }

  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'super_admin') {
    return { error: '오디션을 삭제할 권한이 없습니다.' }
  }

  const { error } = await supabase
    .from('auditions')
    .delete()
    .eq('id', id)

  if (error) return { error: `삭제하지 못했습니다: ${error.message}` }

  revalidatePath('/dashboard/admin/auditions')
  revalidatePath('/auditions')
  return {}
}
