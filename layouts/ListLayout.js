import Link from 'next/link'
import { useRouter } from 'next/router'
import { useState } from 'react'

export function dateLabel(date, locale) {
  return new Intl.DateTimeFormat(locale === 'nl' ? 'nl-NL' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date))
}

export default function ListLayout({
  posts,
  title,
  pageNumber = 1,
  pageSize = posts.length || 1,
  tag = false,
}) {
  const { locale } = useRouter()
  const nl = locale === 'nl'
  const [query, setQuery] = useState('')
  const q = query.toLowerCase().trim()
  const visible = q
    ? posts.filter((post) =>
        [post.title, post.summary, ...post.tags].join(' ').toLowerCase().includes(q)
      )
    : posts.slice((pageNumber - 1) * pageSize, pageNumber * pageSize)
  const pages = Math.ceil(posts.length / pageSize)
  return (
    <div className="journal">
      {tag && (
        <Link href="/tags">
          <a className="back">← {nl ? 'Onderwerpen' : 'Topics'}</a>
        </Link>
      )}
      <h1 className="display-title">{title}</h1>
      <div className="journal-tools">
        <label>
          <svg
            width="16"
            height="16"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="6" />
            <path d="m13 13 5 5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={nl ? 'Zoek artikelen' : 'Search articles'}
            placeholder={nl ? 'Zoek artikelen' : 'Search articles'}
          />
        </label>
        <Link href={tag ? '/blog' : '/tags'}>
          <a>{tag ? 'Blog' : nl ? 'Onderwerpen' : 'Topics'} ↗</a>
        </Link>
        <a href={nl ? '/feed.nl.xml' : '/feed.xml'}>RSS</a>
      </div>
      <div aria-live="polite">
        {visible.map(({ slug, date, title, summary }) => (
          <Link key={slug} href={'/blog/' + slug} scroll={false}>
            <a className="entry">
              <time dateTime={date}>{dateLabel(date, locale)}</time>
              <div>
                <h2>{title}</h2>
                <p>{summary}</p>
              </div>
              <span aria-hidden="true">↗</span>
            </a>
          </Link>
        ))}
        {!visible.length && (
          <p className="note">
            {nl
              ? 'Geen artikelen gevonden. Probeer een ander zoekwoord.'
              : 'No articles found. Try a different search.'}
          </p>
        )}
      </div>
      {!q && pages > 1 && (
        <div className="pagination">
          {pageNumber > 1 ? (
            <Link href={pageNumber === 2 ? '/blog' : '/blog/page/' + (pageNumber - 1)}>
              <a>← {nl ? 'Nieuwer' : 'Newer'}</a>
            </Link>
          ) : (
            <span />
          )}
          <span>
            {pageNumber} / {pages}
          </span>
          {pageNumber < pages ? (
            <Link href={'/blog/page/' + (pageNumber + 1)}>
              <a>{nl ? 'Ouder' : 'Older'} →</a>
            </Link>
          ) : (
            <span />
          )}
        </div>
      )}
    </div>
  )
}
