import { getBlogPost, getSortedBlogPosts, BLOG_AUTHOR } from '@/data/blogPosts'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { formatDate } from '@/lib/date'
import { getLocale } from 'next-intl/server'

export async function generateStaticParams() {
  const posts = getSortedBlogPosts()
  return posts.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const post = getBlogPost(slug)
  if (!post) return { title: '블로그 | OzKoStage' }
  return {
    title: `${post.title} | OzKoStage 블로그`,
    description: post.description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.date,
    },
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const locale = await getLocale()
  const { slug } = await params
  const post = getBlogPost(slug)
  if (!post) notFound()

  const posts = getSortedBlogPosts()
  const idx = posts.findIndex((p) => p.slug === slug)
  const prev = idx < posts.length - 1 ? posts[idx + 1] : null
  const next = idx > 0 ? posts[idx - 1] : null

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://ozkostage.com'
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    inLanguage: 'ko',
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${siteUrl}/blog/${slug}` },
    // 운영자 한 사람이 쓴 글이다. 'Organization' 으로 두면 누가 썼는지 드러나지 않는다.
    author: {
      '@type': 'Person',
      name: BLOG_AUTHOR.name,
      description: BLOG_AUTHOR.bio,
      url: `${siteUrl}/about`,
    },
    publisher: {
      '@type': 'Organization',
      name: 'OzKoStage',
      url: siteUrl,
      logo: { '@type': 'ImageObject', url: `${siteUrl}/icons/icon-96.png` },
    },
  }

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto', padding: '48px 16px 80px' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Link
        href="/blog"
        style={{ fontSize: '14px', color: colors.green, textDecoration: 'none', display: 'inline-block', marginBottom: '32px' }}
      >
        ← 블로그 목록
      </Link>

      <article>
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <time
              dateTime={post.date}
              style={{ fontSize: '13px', color: colors.blackLight }}
            >
              {formatDate(post.date, locale, { year: 'numeric', month: 'long', day: 'numeric' })}
            </time>
            <span style={{ fontSize: '13px', color: colors.border }}>·</span>
            <span style={{ fontSize: '13px', color: colors.blackLight }}>
              {post.readingMinutes}분 읽기
            </span>
            <span style={{ fontSize: '13px', color: colors.border }}>·</span>
            {/* 예전에는 'OzKoStage 편집팀'이라고 적혀 있었다. 편집팀은 없다 */}
            <span style={{ fontSize: '13px', color: colors.blackLight }}>
              {BLOG_AUTHOR.name}
            </span>
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, color: colors.black, lineHeight: 1.4, margin: 0 }}>
            {post.title}
          </h1>
        </div>

        {post.updated && (
          <p style={{ fontSize: '13px', color: colors.blackLight, marginTop: '-12px', marginBottom: '24px' }}>
            {formatDate(post.updated, locale, { year: 'numeric', month: 'long', day: 'numeric' })} 수정
          </p>
        )}

        <div
          className="blog-content"
          dangerouslySetInnerHTML={{ __html: post.content }}
          style={{ lineHeight: 1.8, color: colors.black }}
        />

        {/* 글쓴이 — 누가 어떤 경험으로 쓴 글인지 밝혀둔다 */}
        <aside
          style={{
            marginTop: '48px', padding: '20px 24px',
            border: `1px solid ${colors.border}`, borderRadius: '12px',
          }}
        >
          <p style={{ fontSize: '14px', fontWeight: 700, color: colors.black, margin: '0 0 6px' }}>
            {BLOG_AUTHOR.name}
          </p>
          <p style={{ fontSize: '14px', color: colors.blackLight, lineHeight: 1.7, margin: 0 }}>
            {BLOG_AUTHOR.bio}
          </p>
          <p style={{ fontSize: '13px', color: colors.blackLight, margin: '10px 0 0' }}>
            내용에 잘못된 부분이 있으면{' '}
            <Link href="/contact" style={{ color: colors.green }}>문의하기</Link>로 알려주세요.
          </p>
        </aside>
      </article>

      <style>{`
        .blog-content p { margin: 0 0 20px; font-size: 16px; }
        .blog-content h2 { font-size: 20px; font-weight: 700; margin: 36px 0 12px; color: ${colors.black}; }
        .blog-content ul { padding-left: 20px; margin: 0 0 20px; }
        .blog-content li { margin-bottom: 8px; font-size: 16px; }
        .blog-content strong { font-weight: 700; }
        .blog-content blockquote { border-left: 3px solid ${colors.green}; padding-left: 16px; margin: 0 0 20px; color: ${colors.blackLight}; font-style: italic; }
      `}</style>

      {(prev || next) && (
        <nav
          style={{
            marginTop: '56px', paddingTop: '32px',
            borderTop: `1px solid ${colors.border}`,
            display: 'flex', justifyContent: 'space-between', gap: '16px',
          }}
        >
          {prev ? (
            <Link
              href={`/blog/${prev.slug}`}
              style={{ textDecoration: 'none', flex: 1 }}
            >
              <p style={{ fontSize: '12px', color: colors.blackLight, margin: '0 0 4px' }}>← 이전 글</p>
              <p style={{ fontSize: '14px', fontWeight: 600, color: colors.black, margin: 0, lineHeight: 1.4 }}>
                {prev.title}
              </p>
            </Link>
          ) : <div style={{ flex: 1 }} />}

          {next && (
            <Link
              href={`/blog/${next.slug}`}
              style={{ textDecoration: 'none', flex: 1, textAlign: 'right' }}
            >
              <p style={{ fontSize: '12px', color: colors.blackLight, margin: '0 0 4px' }}>다음 글 →</p>
              <p style={{ fontSize: '14px', fontWeight: 600, color: colors.black, margin: 0, lineHeight: 1.4 }}>
                {next.title}
              </p>
            </Link>
          )}
        </nav>
      )}
    </div>
  )
}
