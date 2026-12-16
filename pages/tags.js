import { topicName } from '@/data/topicNames'
import Link from 'next/link'
import { PageSEO } from '@/components/SEO'
import { getAllTags } from '@/lib/tags'
export async function getStaticProps({ locale, defaultLocale }) {
  const tags = await getAllTags('blog', locale === defaultLocale ? '' : locale)
  return { props: { locale, tags } }
}
export default function Tags({ locale, tags }) {
  const title = locale === 'nl' ? 'Onderwerpen' : 'Topics'
  return (
    <>
      <PageSEO
        title={title}
        description={
          locale === 'nl'
            ? 'Blader door alle artikelen van Thomas Ansems per onderwerp.'
            : 'Browse Thomas Ansems’ articles by topic.'
        }
      />
      <Link href="/blog">
        <a className="back">← Blog</a>
      </Link>
      <h1 className="display-title">{title}</h1>
      <div className="topics">
        {Object.keys(tags)
          .sort((a, b) => tags[b] - tags[a])
          .map((tag) => (
            <Link key={tag} href={'/tags/' + tag}>
              <a>
                {topicName(tag, locale)}
                <sup>{tags[tag]}</sup>
              </a>
            </Link>
          ))}
      </div>
    </>
  )
}
