import { topicName } from '@/data/topicNames'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { PageSEO } from '@/components/SEO'
import kebabCase from '@/lib/utils/kebabCase'
import { dateLabel } from './ListLayout'

export default function PostLayout({ frontMatter: post, prev, next, availableLocales, children }) {
  const { locale } = useRouter()
  const nl = locale === 'nl'
  return (
    <article className="article">
      <PageSEO
        title={post.title}
        description={post.summary}
        post={post}
        image={post.images?.[0]}
        availableLocales={availableLocales}
      />
      <div className="article-meta">
        <Link href="/blog">
          <a className="back">← Blog</a>
        </Link>
        <time dateTime={post.date}>{dateLabel(post.date, locale)}</time>
        <span>
          {Math.ceil(post.readingTime.minutes)} {nl ? 'min lezen' : 'min read'}
        </span>
      </div>
      <h1 className="article-title">{post.title}</h1>
      <div className="byline">
        <Link href="/about">
          <a>Thomas Ansems</a>
        </Link>
        {post.tags?.map((tag) => (
          <Link key={tag} href={'/tags/' + kebabCase(tag)}>
            <a>#{topicName(tag, locale)}</a>
          </Link>
        ))}
      </div>
      <div className="prose">{children}</div>
      <div className="related">
        {prev && (
          <Link href={'/blog/' + prev.slug}>
            <a>
              <small>← {nl ? 'Vorig artikel' : 'Previous article'}</small>
              {prev.title}
            </a>
          </Link>
        )}
        {next && (
          <Link href={'/blog/' + next.slug}>
            <a>
              <small>{nl ? 'Volgend artikel' : 'Next article'} →</small>
              {next.title}
            </a>
          </Link>
        )}
      </div>
    </article>
  )
}
