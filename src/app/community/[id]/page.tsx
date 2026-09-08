import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { colors } from '@/lib/colors'
import { getLocale, getTranslations } from 'next-intl/server'
import Link from 'next/link'
import ReportLink from '@/components/ReportLink'
import PostActions from './_components/PostActions'
import CommentSection from './_components/CommentSection'
import LikeButton from './_components/LikeButton'
import AdSlot from '@/components/AdSlot'
import type { Metadata } from 'next'
import Image from 'next/image'
import PostContent from '@/components/community/PostContent'
import { externalLinkName, extractExternalUrls, safeExternalUrl } from '@/lib/communityContent'
import ShareButton from './_components/ShareButton'

/**
 * 공유 미리보기가 없으면 카톡·SNS에 링크를 올려도 사이트 기본값만 뜬다.
 * 커뮤니티 글은 유입 경로라 제목·본문 요약을 실어 보낸다.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase
    .from('posts')
    .select('title, content, image_urls')
    .eq('id', id)
    .eq('is_deleted', false)
    .maybeSingle()

  if (!data) return { title: '커뮤니티 | OzKoStage' }
  const title = `${data.title} | OzKoStage`
  const description = (data.content as string | null)?.replace(/\s+/g, ' ').slice(0, 160)
    ?? 'OzKoStage 커뮤니티'
  return {
    title,
    description,
    alternates: { canonical: `/community/${id}` },
    openGraph: { title, description, type: 'article', images: data.image_urls?.[0] ? [data.image_urls[0]] : undefined },
  }
}

const CATEGORY_COLOR: Record<string, string> = {
  free: colors.blackLight,
  meetup: colors.blue,
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const locale = await getLocale()
  const t = await getTranslations('community')
  const supabase = await createClient()

  // 조회수 증가
  await supabase.rpc('increment_post_view', { post_id: id })

  const { data: post } = await supabase
    .from('posts')
    .select(`
      id, category, title, content, image_urls, location, schedule_text, time_text, fee_text, external_url,
      view_count, is_pinned, created_at, updated_at,
      author_id,
      users ( id, name )
    `)
    .eq('id', id)
    .eq('is_deleted', false)
    .maybeSingle()

  if (!post) notFound()

  const { data: relatedPosts } = await supabase
    .from('posts')
    .select('id, category, title, image_urls, created_at')
    .eq('is_deleted', false)
    .eq('category', post.category)
    .neq('id', id)
    .order('created_at', { ascending: false })
    .limit(3)

  // 좋아요 수
  const { count: likeCount } = await supabase
    .from('post_likes')
    .select('*', { count: 'exact', head: true })
    .eq('post_id', id)

  // 댓글 (대댓글 포함)
  const { data: comments } = await supabase
    .from('post_comments')
    .select(`
      id, content, parent_id, created_at,
      author_id,
      users ( id, name )
    `)
    .eq('post_id', id)
    .eq('is_deleted', false)
    .order('created_at', { ascending: true })

  // 현재 로그인 유저
  const { data: { user } } = await supabase.auth.getUser()
  const currentUserId = user?.id ?? null

  // 내가 좋아요 눌렀는지
  let myLike: string | null = null
  if (currentUserId) {
    const { data: likeData } = await supabase
      .from('post_likes')
      .select('id')
      .eq('post_id', id)
      .eq('user_id', currentUserId)
      .maybeSingle()
    myLike = likeData?.id ?? null
  }

  const dateFormatter = new Intl.DateTimeFormat(locale === 'en' ? 'en-AU' : 'ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  const catLabel = post.category === 'meetup' ? t('categoryMeetup') : t('categoryFree')
  const catColor = CATEGORY_COLOR[post.category] ?? colors.blackLight
  const isOwn = currentUserId === post.author_id

  const postUsers = post.users as unknown as { id: string; name: string } | null
  const links = [...new Set([
    safeExternalUrl(post.external_url),
    ...extractExternalUrls(post.content),
  ].filter((url): url is string => Boolean(url)))]
  const infoItems = [
    post.location && ['📍', t('locationLabel'), post.location],
    post.schedule_text && ['📅', t('scheduleLabel'), post.schedule_text],
    post.time_text && ['⏰', t('timeLabel'), post.time_text],
    post.fee_text && ['💰', t('feeLabel'), post.fee_text],
  ].filter((item): item is string[] => Boolean(item))

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">

      {/* 뒤로가기 */}
      <Link href="/community"
        className="text-sm hover:opacity-70 transition mb-6 inline-block"
        style={{ color: colors.blackLight }}>
        {t('backToList')}
      </Link>

      {/* 게시글 본문 */}
      <article className="overflow-hidden rounded-3xl border-2 mb-6" style={{ borderColor: colors.border }}>

        {post.image_urls?.[0] && (
          <div className="relative aspect-[16/9] w-full bg-black/5">
            <Image src={post.image_urls[0]} alt="" fill priority sizes="(max-width: 896px) 100vw, 896px" className="object-cover" />
          </div>
        )}

        <div className="p-5 sm:p-8">

        {/* 카테고리 배지 */}
        <div className="flex items-center gap-2 mb-4">
          {post.is_pinned && (
            <span className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{ backgroundColor: colors.gold + '33', color: colors.gold }}>
              📌 {t('pinned')}
            </span>
          )}
          <span className="text-sm px-3 py-1 rounded-full font-semibold"
            style={{ backgroundColor: catColor + '22', color: catColor }}>
            {catLabel}
          </span>
        </div>

        {/* 제목 */}
        <h1 className="text-2xl sm:text-4xl font-bold leading-tight mb-5" style={{ color: colors.black }}>
          {post.title}
        </h1>

        {/* 작성자 / 날짜 / 조회수 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs text-white"
              style={{ backgroundColor: colors.green }}>
              {postUsers?.name?.charAt(0) ?? '?'}
            </div>
            <span className="text-sm font-medium" style={{ color: colors.black }}>
              {postUsers?.name ?? t('anonymous')}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs" style={{ color: colors.blackLight }}>
            <span>👁 {(post.view_count ?? 0) + 1}</span>
            <span>{dateFormatter.format(new Date(post.created_at))}</span>
          </div>
        </div>

        {infoItems.length > 0 && (
          <section className="mb-8 grid gap-3 rounded-2xl p-4 sm:grid-cols-2" style={{ backgroundColor: catColor + '0D' }}>
            {infoItems.map(([icon, label, value]) => (
              <div key={label} className="flex gap-3 rounded-xl bg-white/75 p-3">
                <span aria-hidden>{icon}</span>
                <div><p className="text-xs font-semibold" style={{ color: colors.blackLight }}>{label}</p><p className="mt-0.5 text-sm font-medium">{value}</p></div>
              </div>
            ))}
          </section>
        )}

        <div className="mx-auto mb-8 max-w-2xl" style={{ color: colors.black }}>
          <PostContent content={post.content} />
        </div>

        {links.length > 0 && (
          <div className="mb-8 grid gap-3 sm:grid-cols-2">
            {links.map(url => (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border-2 p-4 font-semibold transition hover:-translate-y-0.5 hover:shadow-sm"
                style={{ borderColor: colors.border }}>
                <span>🔗 {externalLinkName(url, { instagram: t('instagramLink'), youtube: t('youtubeLink'), website: t('websiteLink') })}</span>
                <span aria-hidden>↗</span>
              </a>
            ))}
          </div>
        )}

        {/* 좋아요 + 수정/삭제 버튼 */}
        <div className="flex items-center justify-between pt-4 border-t"
          style={{ borderColor: colors.border }}>
          <LikeButton
            postId={id}
            initialCount={likeCount ?? 0}
            initialLikeId={myLike}
            currentUserId={currentUserId}
          />
          <ShareButton title={post.title} />
          {isOwn ? (
            <PostActions postId={id} />
          ) : (
            /* 자기 글은 신고할 일이 없다 */
            <ReportLink kind="post" path={`/community/${id}`} label={t('reportBtn')} />
          )}
        </div>
        </div>
      </article>

      {(relatedPosts?.length ?? 0) > 0 && (
        <section className="mb-8">
          <h2 className="mb-4 text-xl font-bold">{t('relatedPosts')}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {relatedPosts?.map(related => (
              <Link key={related.id} href={`/community/${related.id}`} className="overflow-hidden rounded-2xl border transition hover:-translate-y-1 hover:shadow-md" style={{ borderColor: colors.border }}>
                {related.image_urls?.[0] ? (
                  <div className="relative aspect-[16/9]"><Image src={related.image_urls[0]} alt="" fill sizes="(max-width: 640px) 100vw, 280px" className="object-cover" /></div>
                ) : <div className="aspect-[16/9]" style={{ backgroundColor: catColor + '16' }} />}
                <p className="line-clamp-2 p-4 text-sm font-semibold">{related.title}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 댓글 섹션 */}
      {/* 광고 — 승인 전에는 아무것도 렌더되지 않는다 */}
      <AdSlot slot="0000000001" className="my-6" />

      <CommentSection
        postId={id}
        initialComments={(comments ?? []) as unknown as {
          id: string
          content: string
          parent_id: string | null
          created_at: string
          author_id: string
          users: { id: string; name: string } | null
        }[]}
        currentUserId={currentUserId}
      />

    </div>
  )
}
