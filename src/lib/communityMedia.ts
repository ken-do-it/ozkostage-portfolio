import type { SupabaseClient } from '@supabase/supabase-js'

export const COMMUNITY_IMAGE_MAX_BYTES = 5 * 1024 * 1024
export const COMMUNITY_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export async function uploadCommunityImage(
  supabase: SupabaseClient,
  userId: string,
  file: File,
) {
  if (!COMMUNITY_IMAGE_TYPES.includes(file.type)) throw new Error('invalid-image-type')
  if (file.size > COMMUNITY_IMAGE_MAX_BYTES) throw new Error('image-too-large')

  const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const path = `${userId}/${crypto.randomUUID()}.${extension}`
  const { error } = await supabase.storage.from('community').upload(path, file, {
    cacheControl: '31536000',
    contentType: file.type,
    upsert: false,
  })
  if (error) throw error

  return {
    path,
    publicUrl: supabase.storage.from('community').getPublicUrl(path).data.publicUrl,
  }
}

export function communityImagePath(publicUrl: string) {
  const marker = '/storage/v1/object/public/community/'
  const index = publicUrl.indexOf(marker)
  return index === -1 ? null : decodeURIComponent(publicUrl.slice(index + marker.length))
}

