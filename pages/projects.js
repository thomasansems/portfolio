/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { projectsFor } from '@/data/orbit'
import archive from '@/data/projectsData'
import { PageSEO } from '@/components/SEO'
import { sceneUrl } from '@/components/LayoutWrapper'
import CustomLink from '@/components/Link'

export async function getStaticProps({ locale }) {
  return { props: { locale } }
}
export default function Projects({ locale }) {
  const nl = locale === 'nl'
  const title = nl ? 'Projecten' : 'Selected work'
  const projects = projectsFor(locale)
  const more = archive[locale].filter((item) => !projects.some((p) => p.image === item.imgSrc))
  return (
    <>
      <PageSEO
        title={title}
        description={
          nl
            ? 'Van de livechat van BMW tot je eigen kerstfilm met aiisajoke.com. Bekijk het werk van Thomas Ansems en lees hoe de projecten tot stand kwamen.'
            : 'From BMW live chat to a personalised film from aiisajoke.com. Explore Thomas Ansems’ projects, the ideas behind them and how they were built.'
        }
      />
      <h1 className="display-title">{title}</h1>
      {projects.map(({ id, title, type, image, intro, href, action }, i) => (
        <details key={id} className="row" name="project">
          <summary>
            <img src={image} alt="" loading="lazy" decoding="async" width="104" height="62" />
            <span className="title">{title}</span>
            <span className="meta">{type}</span>
            <span className="plus" aria-hidden="true" />
          </summary>
          <article>
            <p>{intro}</p>
            <div className="links">
              <Link href={'/projects/' + id}>
                <a>{nl ? 'Het verhaal' : 'Project story'} →</a>
              </Link>
              <Link href={sceneUrl(i + 1)} scroll={false}>
                <a>{nl ? 'Vlieg erheen' : 'Fly to project'}</a>
              </Link>
              <a target="_blank" rel="noopener noreferrer" href={href}>
                {action} ↗
              </a>
            </div>
          </article>
        </details>
      ))}
      <h2 className="subhead">{nl ? 'Meer werk' : 'More work'}</h2>
      {more.map(({ title, imgSrc, tags, description, href, moreInfoText }) => (
        <details key={title} className="row" name="archive">
          <summary>
            <img src={imgSrc} alt="" loading="lazy" width="104" height="62" />
            <span className="title">{title}</span>
            <span className="meta">{tags.slice(0, 2).join(' · ')}</span>
            <span className="plus" aria-hidden="true" />
          </summary>
          <article>
            <p>{description}</p>
            <div className="links">
              <CustomLink href={href}>{moreInfoText} →</CustomLink>
            </div>
          </article>
        </details>
      ))}
    </>
  )
}
