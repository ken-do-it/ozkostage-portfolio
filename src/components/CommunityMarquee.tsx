'use client'

import Link from 'next/link'
import { useLocale } from 'next-intl'
import type { HomePageData, HomeMessages } from '@/components/HomeClient'
import Image from 'next/image'

type Post = HomePageData['communityPosts'][number]

type Props = {
  posts: Post[]
  messages: Pick<HomeMessages,
    | 'communityCategoryFree'
    | 'communityCategoryMeetup'
    | 'communityAnonymous'
  >
}

const categoryColors: Record<string, { color: string; background: string }> = {
  free: { color: '#6e6e73', background: '#e8e8ed' },
  meetup: { color: '#0071e3', background: '#e7f2ff' },
}

export default function CommunityMarquee({ posts, messages }: Props) {
  const locale = useLocale()
  const formatter = new Intl.DateTimeFormat(locale === 'ko' ? 'ko-KR' : 'en-AU', {
    month: 'short',
    day: 'numeric',
  })

  if (posts.length === 0) return null

  const categoryLabel = (category: string) => {
    if (category === 'free') return messages.communityCategoryFree
    if (category === 'meetup') return messages.communityCategoryMeetup
    return category
  }

  const renderCard = (post: Post, key: string, duplicate = false) => {
    const categoryStyle = categoryColors[post.category] ?? categoryColors.free
    const verticalPosition = post.category === 'meetup'
      ? 'community-marquee-card--top'
      : 'community-marquee-card--bottom'
    return (
      <Link
        key={key}
        href={`/community/${post.id}`}
        aria-hidden={duplicate || undefined}
        tabIndex={duplicate ? -1 : undefined}
        className={`community-marquee-card ${verticalPosition} group flex-shrink-0 rounded-2xl border p-5 transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4`}
      >
        {post.imageUrl && (
          <div className="relative -mx-5 -mt-5 mb-4 aspect-[16/7] overflow-hidden rounded-t-2xl bg-black/5">
            <Image src={post.imageUrl} alt="" fill sizes="320px" className="object-cover transition duration-300 group-hover:scale-[1.03]" />
          </div>
        )}
        <div className="flex items-center justify-between gap-3 mb-4">
          <span className="rounded-full px-2.5 py-1 text-xs font-semibold"
            style={{ color: categoryStyle.color, backgroundColor: categoryStyle.background }}>
            {categoryLabel(post.category)}
          </span>
          <span className="text-xs" style={{ color: '#86868b' }}>
            {formatter.format(new Date(post.created_at))}
          </span>
        </div>
        <h3 className="font-semibold text-base line-clamp-2 mb-2" style={{ color: '#1d1d1f' }}>
          {post.title}
        </h3>
        <p className="text-sm leading-relaxed line-clamp-2 mb-5" style={{ color: '#6e6e73' }}>
          {post.content}
        </p>
        {post.category === 'meetup' && (post.location || post.scheduleText || post.timeText) && (
          <p className="mb-4 line-clamp-1 text-xs font-medium" style={{ color: '#0071e3' }}>
            {[post.location && `📍 ${post.location}`, post.scheduleText && `📅 ${post.scheduleText}`, post.timeText && `⏰ ${post.timeText}`].filter(Boolean).join(' · ')}
          </p>
        )}
        <div className="flex items-center justify-between gap-3 text-xs" style={{ color: '#86868b' }}>
          <span className="truncate">{post.authorName ?? messages.communityAnonymous}</span>
          <span className="whitespace-nowrap">👁 {post.view_count} · ♥ {post.likeCount} · 💬 {post.commentCount}</span>
        </div>
      </Link>
    )
  }

  if (posts.length < 3) {
    return (
      <div className="community-marquee-static flex justify-center gap-4 flex-wrap px-4">
        {posts.map((post) => renderCard(post, post.id))}
      </div>
    )
  }

  return (
    <div className="community-marquee" aria-label={locale === 'ko' ? '최신 커뮤니티 게시글' : 'Latest community posts'}>
      <div className="community-marquee-track">
        <div className="community-marquee-group">
          {posts.map((post) => renderCard(post, `primary-${post.id}`))}
        </div>
        <div className="community-marquee-group" aria-hidden="true">
          {posts.map((post) => renderCard(post, `duplicate-${post.id}`, true))}
        </div>
      </div>
    </div>
  )
}
