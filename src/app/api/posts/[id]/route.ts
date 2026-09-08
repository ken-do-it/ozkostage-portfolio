import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()

  // 게시글 조회 — 작성자 또는 super_admin만 삭제 가능
  const { data: post } = await admin.from('posts').select('author_id').eq('id', id).single()
  if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { data: userData } = await admin.from('users').select('role').eq('id', user.id).single()
  const isSuperAdmin = userData?.role === 'super_admin'
  const isAuthor = post.author_id === user.id

  if (!isSuperAdmin && !isAuthor) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { error } = await admin.from('posts').update({ is_deleted: true }).eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ ok: true })
}
