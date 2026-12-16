import { PageSEO } from '@/components/SEO'
import Link from 'next/link'

export async function getStaticProps({ locale }) {
  return { props: { locale } }
}
export default function Home({ locale }) {
  return (
    <>
      <PageSEO />
      <noscript>
        <Link href="/projects">
          <a>{locale === 'nl' ? 'Bekijk mijn projecten' : 'Explore my work'}</a>
        </Link>
      </noscript>
    </>
  )
}
