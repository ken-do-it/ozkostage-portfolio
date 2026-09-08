import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { isUuid, logApiError, readJsonObject } from '@/lib/apiValidation'

const MAX_COMMENT_LENGTH = 1000

// 댓글 삭제 (소프트)
export async function DELETE(req: NextRequest) {
  const body = await readJsonObject(req)
  const commentId = body?.commentId
  if (!isUuid(commentId)) return NextResponse.json({ error: 'Invalid commentId' }, { status: 400 })

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()
  const { data: comment } = await admin.from('post_comments').select('author_id').eq('id', commentId).single()
  if (!comment) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { data: userData } = await admin.from('users').select('role').eq('id', user.id).single()
  if (comment.author_id !== user.id && userData?.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { error } = await admin.from('post_comments').update({ is_deleted: true }).eq('id', commentId)
  if (error) {
    logApiError('comments:delete', error)
    return NextResponse.json({ error: '댓글을 삭제하지 못했습니다' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}

// 댓글 수정
export async function PATCH(req: NextRequest) {
  const body = await readJsonObject(req)
  const commentId = body?.commentId
  const content = typeof body?.content === 'string' ? body.content.trim() : ''
  if (!isUuid(commentId) || !content || content.length > MAX_COMMENT_LENGTH) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()
  const { data: comment } = await admin.from('post_comments').select('author_id').eq('id', commentId).single()
  if (!comment) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  if (comment.author_id !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { error } = await admin.from('post_comments').update({ content: content.trim() }).eq('id', commentId)
  if (error) {
    logApiError('comments:update', error)
    return NextResponse.json({ error: '댓글을 수정하지 못했습니다' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
