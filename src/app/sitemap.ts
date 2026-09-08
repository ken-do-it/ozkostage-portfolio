import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { MetadataRoute } from 'next'
import { getSortedBlogPosts } from '@/data/blogPosts'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://ozkostage.com'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient()
  const admin = createAdminClient()

  // 공연 목록
  const { data: productions } = await supabase
    .from('productions')
    .select('slug, updated_at')
    .eq('is_published', true)

  // 극단 목록
  const { data: companies } = await supabase
    .from('companies')
    .select('slug, updated_at')
    .eq('is_active', true)

  // 오디션 목록
  const { data: auditions } = await supabase
    .from('auditions')
    .select('id, updated_at')
    .eq('is_published', true)

  // 아티스트 목록
  const { data: artists } = await admin
    .from('users')
    .select('id, updated_at')
    .eq('is_artist_public', true)

  const productionUrls: MetadataRoute.Sitemap = (productions ?? []).map((p) => ({
    url: `${BASE_URL}/productions/${p.slug}`,
    lastModified: p.updated_at ? new Date(p.updated_at) : undefined,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  const companyUrls: MetadataRoute.Sitemap = (companies ?? []).map((c) => ({
    url: `${BASE_URL}/companies/${c.slug}`,
    lastModified: c.updated_at ? new Date(c.updated_at) : undefined,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const auditionUrls: MetadataRoute.Sitemap = (auditions ?? []).map((a) => ({
    url: `${BASE_URL}/auditions/${a.id}`,
    lastModified: a.updated_at ? new Date(a.updated_at) : undefined,
    changeFrequency: 'weekly',
    priority: 0.7,
  }))

  const artistUrls: MetadataRoute.Sitemap = (artists ?? []).map((a) => ({
    url: `${BASE_URL}/artists/${a.id}`,
    lastModified: a.updated_at ? new Date(a.updated_at) : undefined,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  const blogUrls: MetadataRoute.Sitemap = getSortedBlogPosts().map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  return [
    { url: BASE_URL,                        priority: 1.0, changeFrequency: 'daily' },
    { url: `${BASE_URL}/productions`,       priority: 0.9, changeFrequency: 'daily' },
    { url: `${BASE_URL}/auditions`,         priority: 0.9, changeFrequency: 'daily' },
    { url: `${BASE_URL}/companies`,         priority: 0.8, changeFrequency: 'weekly' },
    { url: `${BASE_URL}/artists`,           priority: 0.7, changeFrequency: 'weekly' },
    { url: `${BASE_URL}/events`,            priority: 0.7, changeFrequency: 'daily' },
    { url: `${BASE_URL}/community`,         priority: 0.6, changeFrequency: 'daily' },
    { url: `${BASE_URL}/about`,             priority: 0.5, changeFrequency: 'monthly' },
    { url: `${BASE_URL}/contact`,           priority: 0.5, changeFrequency: 'monthly' },
    { url: `${BASE_URL}/blog`,              priority: 0.5, changeFrequency: 'weekly' },
    ...blogUrls,
    ...productionUrls,
    ...companyUrls,
    ...auditionUrls,
    ...artistUrls,
  ]
}
