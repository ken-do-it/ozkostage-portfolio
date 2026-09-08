import { createClient } from '@/lib/supabase/server'
import { colors } from '@/lib/colors'
import { getTranslations, getLocale } from 'next-intl/server'
import Link from 'next/link'
import type { Metadata } from 'next'
import Pagination from '@/components/Pagination'
import Image from 'next/image'

const PAGE_SIZE = 20

export const revalidate = 30

// 정적 metadata 는 로케일을 모른다. 영어 사용자에게도 한국어 제목·설명이 나가므로
// generateMetadata 로 바꿔 현재 로케일의 문구를 쓴다.
export async function generateMetadata(): Promise<Metadata> {
  const tm = await getTranslations('community')
  return {
    title: tm('metaTitle'),
    description: tm('metaDescription'),
    alternates: { canonical: '/community' },
  }
}

const CATEGORIES = ['all', 'free', 'meetup'] as const
type Category = typeof CATEGORIES[number]

const CATEGORY_KEYS: Record<Category, string> = {
  all: 'categoryAll',
  free: 'categoryFree',
  meetup: 'categoryMeetup',
}

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>
}) {
  const t = await getTranslations('community')
  const locale = await getLocale()
  const params = await searchParams
  const category = (params.category as Category) ?? 'all'
  const page = Math.max(1, parseInt(params.page ?? '1', 10))
  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  const supabase = await createClient()

  let query = supabase
    .from('posts')
    .select(`
      id, category, title, content, image_urls, location, schedule_text, time_text, view_count, is_pinned, created_at,
      users ( id, name ),
      post_likes ( id ),
      post_comments ( id )
    `, { count: 'exact' })
    .eq('is_deleted', false)
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (category !== 'all') {
    query = query.eq('category', category)
  }

  const { data: posts, count } = await query
  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE)

  const list = (posts ?? []) as unknown as {
    id: string
    category: string
    title: string
    content: string
    image_urls: string[] | null
    location: string | null
    schedule_text: string | null
    time_text: string | null
    view_count: number
    is_pinned: boolean
    created_at: string
    users: { id: string; name: string } | null
    post_likes: { id: string }[]
    post_comments: { id: string }[]
  }[]

  const dateFormatter = new Intl.DateTimeFormat(locale === 'en' ? 'en-AU' : 'ko-KR', {
    month: 'short',
    day: 'numeric',
  })

  const categoryLabel: Record<string, string> = {
    free: t('categoryFree'),
    meetup: t('categoryMeetup'),
  }

  const categoryColor: Record<string, string> = {
    free: colors.blackLight,
    review: colors.green,
    meetup: colors.blue,
    qna: colors.gold,
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">

      {/* 헤더 */}
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold" style={{ color: colors.black }}>
          💬 {t('title')}
        </h1>
        <Link
          href="/community/new"
          className="px-4 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
          style={{ backgroundColor: colors.green }}>
          {t('newPost')}
        </Link>
      </div>
      <p className="text-sm mb-6" style={{ color: colors.blackLight }}>{t('subtitle')}</p>

      {/* 카테고리 탭 */}
      <div className="flex gap-2 flex-wrap mb-6">
        {CATEGORIES.map(cat => {
          const isActive = cat === category
          return (
            <Link
              key={cat}
              href={cat === 'all' ? '/community' : `/community?category=${cat}`}
              className="px-4 py-1.5 rounded-full text-sm font-medium transition border-2"
              style={{
                backgroundColor: isActive ? colors.green : 'transparent',
                color: isActive ? '#fff' : colors.blackLight,
                borderColor: isActive ? colors.green : colors.border,
              }}>
              {t(CATEGORY_KEYS[cat])}
            </Link>
          )
        })}
      </div>

      {/* 게시글 수 */}
      {(count ?? 0) > 0 && (
        <p className="text-xs mb-4" style={{ color: colors.blackLight }}>
          {t('resultCount', { count: count ?? 0 })}
        </p>
      )}

      {/* 목록 */}
      {list.length === 0 && page === 1 ? (
        <div className="py-20 text-center rounded-2xl border-2" style={{ borderColor: colors.border }}>
          <p className="font-semibold mb-1" style={{ color: colors.black }}>{t('noResult')}</p>
          <p className="text-sm" style={{ color: colors.blackLight }}>{t('noResultHint')}</p>
        </div>
      ) : list.length === 0 ? (
        <div className="py-20 text-center rounded-2xl border-2" style={{ borderColor: colors.border }}>
          <p className="font-semibold mb-1" style={{ color: colors.black }}>{t('noResult')}</p>
          <p className="text-sm" style={{ color: colors.blackLight }}>{t('noResultHint')}</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {list.map(post => (
            <Link
              key={post.id}
              href={`/community/${post.id}`}
              className="group overflow-hidden rounded-2xl border-2 transition hover:-translate-y-1 hover:shadow-lg"
              style={{ borderColor: colors.border, backgroundColor: post.is_pinned ? colors.gold + '10' : 'transparent' }}>
              {post.image_urls?.[0] ? (
                <div className="relative aspect-[16/9] overflow-hidden bg-black/5">
                  <Image src={post.image_urls[0]} alt="" fill sizes="(max-width: 640px) 100vw, 500px" className="object-cover transition duration-300 group-hover:scale-[1.02]" />
                </div>
              ) : (
                <div className="flex aspect-[16/7] items-center justify-center text-3xl" style={{ backgroundColor: (categoryColor[post.category] ?? colors.blackLight) + '12' }} aria-hidden>
                  {post.category === 'meetup' ? '🤝' : '💬'}
                </div>
              )}
              <div className="p-5">
                  {/* 카테고리 + 고정 배지 */}
                  <div className="flex items-center gap-2 mb-1">
                    {post.is_pinned && (
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{ backgroundColor: colors.gold + '33', color: colors.gold }}>
                        📌 {t('pinned')}
                      </span>
                    )}
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{ backgroundColor: (categoryColor[post.category] ?? colors.blackLight) + '22', color: categoryColor[post.category] ?? colors.blackLight }}>
                      {categoryLabel[post.category] ?? post.category}
                    </span>
                  </div>

                  {/* 제목 */}
                  <p className="font-semibold text-base line-clamp-2" style={{ color: colors.black }}>
                    {post.title}
                  </p>

                  {/* 본문 미리보기 */}
                  <p className="text-sm mt-2 line-clamp-2 leading-6" style={{ color: colors.blackLight }}>
                    {post.content}
                  </p>
                  {post.category === 'meetup' && (post.location || post.schedule_text || post.time_text) && (
                    <p className="mt-3 line-clamp-1 text-xs font-medium" style={{ color: colors.blue }}>
                      {[post.location && `📍 ${post.location}`, post.schedule_text && `📅 ${post.schedule_text}`, post.time_text && `⏰ ${post.time_text}`].filter(Boolean).join(' · ')}
                    </p>
                  )}

                <div className="mt-4 flex items-end justify-between gap-3 border-t pt-3" style={{ borderColor: colors.border }}>
                  <div>
                  <p className="text-xs mb-1" style={{ color: colors.blackLight }}>
                    {post.users?.name ?? t('anonymous')}
                  </p>
                  <p className="text-xs" style={{ color: colors.blackLight }}>
                    {dateFormatter.format(new Date(post.created_at))}
                  </p>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <span className="text-xs" style={{ color: colors.blackLight }}>
                      👁 {post.view_count}
                    </span>
                    <span className="text-xs" style={{ color: colors.blackLight }}>
                      ❤️ {post.post_likes.length}
                    </span>
                    <span className="text-xs" style={{ color: colors.blackLight }}>
                      💬 {post.post_comments.length}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* 페이지네이션 */}
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        buildHref={(p) => {
          const qs = new URLSearchParams()
          if (category !== 'all') qs.set('category', category)
          if (p > 1) qs.set('page', String(p))
          return `/community${qs.toString() ? `?${qs}` : ''}`
        }}
      />
    </div>
  )
}
