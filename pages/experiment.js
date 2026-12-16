/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { PageSEO } from '@/components/SEO'
import experiments from '@/data/experimentalData'
import { sceneUrl } from '@/components/LayoutWrapper'

export async function getStaticProps({ locale }) {
  return { props: { locale } }
}
export default function Experiments({ locale }) {
  const nl = locale === 'nl'
  const title = nl ? 'Experimenten' : 'Experiments'
  const descriptions = {
    2026: nl
      ? 'Draai de planeet van letters en cijfers. Houd hem vast om de wolkenbanden te splijten en de ringen uiteen te laten vliegen.'
      : 'Spin a planet built from characters. Hold it to split its cloud bands and scatter the rings.',
    2025: nl
      ? 'Een danser, een eindeloze beweging en licht dat de choreografie volgt.'
      : 'A dancer on a loop, with light that follows the choreography.',
    2024: nl
      ? 'Een retrocompositie van eenvoudige vormen. Beweeg je muis om te ontdekken wat er achter de vlakken zit.'
      : 'Move your pointer across a composition of simple shapes to see what the flat planes are hiding.',
    2023: nl
      ? 'Mijn ASCII-banaan uit 2023, nu in de ruimte. Houd hem vast om hem in plakjes te snijden.'
      : 'My 2023 experiment, back in zero gravity. Hold the banana to cut it into slices.',
    2022: nl
      ? 'Een discobal voor in je broekzak, gemaakt met Three.js.'
      : 'A pocket-sized disco ball made with Three.js.',
  }
  return (
    <>
      <PageSEO
        title={title}
        description={
          nl
            ? 'Interactieve experimenten met Three.js, animatie, shaders en ASCII van Thomas Ansems.'
            : 'Interactive Three.js experiments with ASCII, animation and shaders by Thomas Ansems.'
        }
      />
      <h1 className="display-title">{title}</h1>
      {Object.entries(experiments[locale])
        .reverse()
        .flatMap(([year, items]) =>
          items.map(({ title, imgSrc, link, scene }) => (
            <details className="row" name="experiment" key={title}>
              <summary>
                <img src={imgSrc} alt="" width="104" height="62" loading="lazy" />
                <span className="title">{title}</span>
                <span className="meta">{year}</span>
                <span className="plus" aria-hidden="true" />
              </summary>
              <article>
                <p>{descriptions[year]}</p>
                <div className="links">
                  {scene !== undefined && (
                    <Link href={sceneUrl(scene)} scroll={false}>
                      <a>
                        {nl ? 'Start' : 'Play'} {title} →
                      </a>
                    </Link>
                  )}
                  {link && (
                    <a href={link} target="_blank" rel="noopener noreferrer">
                      {scene !== undefined
                        ? 'CodeSandbox'
                        : nl
                        ? 'Open experiment'
                        : 'Open experiment'}{' '}
                      ↗
                    </a>
                  )}
                </div>
              </article>
            </details>
          ))
        )}
    </>
  )
}
