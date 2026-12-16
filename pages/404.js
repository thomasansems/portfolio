import { useRouter } from 'next/router'
import Link from 'next/link'
import { PageSEO } from '@/components/SEO'
export default function Missing() {
  const nl = useRouter().locale === 'nl'
  const title = nl ? 'Pagina niet gevonden' : 'Page not found'
  return (
    <>
      <PageSEO title={title} noindex />
      <h1 className="display-title">404</h1>
      <p className="lead">{title}</p>
      <div className="links">
        <Link href="/">
          <a>{nl ? 'Terug naar de planeet' : 'Return to the planet'} →</a>
        </Link>
      </div>
    </>
  )
}
