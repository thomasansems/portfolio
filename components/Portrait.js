import Link from 'next/link'
import { useRouter } from 'next/router'
import meta from '@/data/siteMetadata'
export function Social() {
  return (
    <>
      <a href={meta.github} target="_blank" rel="noopener noreferrer">
        GitHub ↗
      </a>
      <a href={meta.linkedin} target="_blank" rel="noopener noreferrer">
        LinkedIn ↗
      </a>
    </>
  )
}
export function PostLinks({ posts }) {
  const { locale } = useRouter()
  return (
    <>
      {posts.map(({ slug, title, date }) => (
        <div key={slug} className="row">
          <Link scroll={false} href={'/blog/' + slug}>
            <a>
              <h3>{title}</h3>
              <span className="meta">
                {new Intl.DateTimeFormat(locale === 'nl' ? 'nl-NL' : 'en-GB', {
                  month: 'short',
                  year: 'numeric',
                  timeZone: 'UTC',
                }).format(new Date(date))}
              </span>
            </a>
          </Link>
        </div>
      ))}
    </>
  )
}
