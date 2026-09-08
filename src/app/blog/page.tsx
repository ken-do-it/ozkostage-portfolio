import { getBlogPostsByKind, BLOG_AUTHOR, type BlogPost } from '@/data/blogPosts'
import type { Metadata } from 'next'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { formatDate } from '@/lib/date'
import { getLocale } from 'next-intl/server'

export const metadata: Metadata = {
  title: '블로그 | OzKoStage',
  description: '호주 한인 연극 관람과 오디션 지원에 필요한 정보를 정리합니다. 서비스 사용법과 운영 기록도 함께 남깁니다.',
  alternates: { canonical: '/blog' },
  robots: { index: true, follow: true },
}

export default async function BlogPage() {
  const locale = await getLocale()
  const guides = getBlogPostsByKind('guide')
  const notes = getBlogPostsByKind('notes')

  // 목록을 한 덩어리로 두면 서비스 소개글이 연극 이야기 사이에 섞여, 블로그 전체가
  // 사이트 홍보처럼 읽힌다. 성격이 다른 글은 나눠서 보여준다.
  const renderList = (posts: BlogPost[]) => (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {posts.map((post, i) => (
        <Link key={post.slug} href={`/blog/${post.slug}`} style={{ textDecoration: 'none' }}>
          <article
            style={{
              padding: '24px 0',
              borderTop: i === 0 ? `1px solid ${colors.border}` : undefined,
              borderBottom: `1px solid ${colors.border}`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <time dateTime={post.date} style={{ fontSize: '13px', color: colors.blackLight }}>
                {formatDate(post.date, locale, { year: 'numeric', month: 'long', day: 'numeric' })}
              </time>
              <span style={{ fontSize: '13px', color: colors.border }}>·</span>
              <span style={{ fontSize: '13px', color: colors.blackLight }}>
                {post.readingMinutes}분 읽기
              </span>
            </div>
            <h3
              style={{
                fontSize: '18px', fontWeight: 700, color: colors.black,
                marginBottom: '6px', lineHeight: 1.4,
              }}
            >
              {post.title}
            </h3>
            <p style={{ fontSize: '14px', color: colors.blackLight, lineHeight: 1.6, margin: 0 }}>
              {post.description}
            </p>
          </article>
        </Link>
      ))}
    </div>
  )

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto', padding: '48px 16px 80px' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 800, color: colors.black, marginBottom: '8px' }}>
        블로그
      </h1>
      <p style={{ color: colors.blackLight, fontSize: '15px', marginBottom: '12px' }}>
        호주 한인 연극을 보고, 참여하는 데 필요한 것들을 정리합니다.
      </p>
      <p style={{ color: colors.blackLight, fontSize: '13px', lineHeight: 1.7, marginBottom: '40px' }}>
        글쓴이 <strong style={{ color: colors.black }}>{BLOG_AUTHOR.name}</strong> — {BLOG_AUTHOR.bio}
      </p>

      <h2 style={{ fontSize: '16px', fontWeight: 700, color: colors.black, marginBottom: '4px' }}>
        호주 한인 연극
      </h2>
      <p style={{ fontSize: '13px', color: colors.blackLight, marginBottom: '16px' }}>
        관람과 오디션 지원에 필요한 정보
      </p>
      {renderList(guides)}

      <h2 style={{ fontSize: '16px', fontWeight: 700, color: colors.black, margin: '48px 0 4px' }}>
        서비스 · 개발 노트
      </h2>
      <p style={{ fontSize: '13px', color: colors.blackLight, marginBottom: '16px' }}>
        OzKoStage 사용법과 만들면서 겪은 일들
      </p>
      {renderList(notes)}
    </div>
  )
}
