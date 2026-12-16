/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { PageSEO } from '@/components/SEO'
import { work, projectsFor } from '@/data/orbit'
import { sceneUrl } from '@/components/LayoutWrapper'
export function getStaticPaths({ locales }) {
  return {
    paths: locales.flatMap((locale) => work.map(({ id }) => ({ locale, params: { id } }))),
    fallback: false,
  }
}
export function getStaticProps({ params, locale }) {
  return { props: { projectId: params.id, locale } }
}
export default function Project({ projectId, locale }) {
  const nl = locale === 'nl'
  const projects = projectsFor(locale)
  const index = projects.findIndex((p) => p.id === projectId)
  const { title, type, headline, image, alt, story, tools, href, action, intro, movie } =
    projects[index]
  return (
    <>
      <PageSEO title={title + ' · ' + type} description={intro} image={image} project />
      <article className="story">
        <div className="story-label">
          <Link href="/projects">
            <a>← {nl ? 'Werk' : 'Work'}</a>
          </Link>
          <span>{title}</span>
        </div>
        <h1 className="display-title">{headline}</h1>
        <div className="story-layout">
          <figure>
            {movie ? (
              <video
                src="/static/media/christmas.mp4"
                poster="/static/images/christmas.webp"
                aria-label={nl ? 'Fragment uit de kerstfilm' : 'Christmas movie preview'}
                preload="none"
                playsInline
                muted
                controls
              />
            ) : (
              <img src={image} alt={alt} width="620" height="360" />
            )}
            <figcaption>{tools}</figcaption>
            {movie && (
              <a className="movie-link" href={movie} target="_blank" rel="noopener noreferrer">
                {nl ? 'Maak je eigen kerstfilm' : 'Make a Christmas movie'} ↗
              </a>
            )}
          </figure>
          <div className="story-copy">
            <h2>{type}</h2>
            {story.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div className="links">
              <a target="_blank" rel="noopener noreferrer" href={href}>
                {action} ↗
              </a>
              <Link href={sceneUrl(index + 1)} scroll={false}>
                <a>{nl ? 'Terug naar scène' : 'Return to scene'}</a>
              </Link>
            </div>
          </div>
        </div>
        {movie && (
          <figure className="studio">
            <img src={image} width="1480" height="852" loading="lazy" alt={alt} />
          </figure>
        )}
      </article>
    </>
  )
}
