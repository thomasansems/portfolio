import { getAllFilesFrontMatter } from '@/lib/mdx'
import ListLayout from '@/layouts/ListLayout'
import { PageSEO } from '@/components/SEO'

export const POSTS_PER_PAGE = 5
export async function getStaticProps({ locale, defaultLocale }) {
  const posts = await getAllFilesFrontMatter('blog', locale === defaultLocale ? '' : locale)
  return { props: { locale, posts } }
}
export default function Blog({ locale, posts, pageNumber = 1, availableLocales }) {
  const nl = locale === 'nl'
  const title = nl ? 'Artikelen' : 'Writing'
  const description = nl
    ? 'Mijn ervaringen met webontwikkeling, AI en automatisering. Van mijn eerste website tot de agents die ik dagelijks gebruik.'
    : 'Notes on web development, AI and automation, from my first website to the agents I use every day.'
  return (
    <>
      <PageSEO
        title={pageNumber === 1 ? 'Blog' : 'Blog · ' + pageNumber}
        description={description}
        availableLocales={availableLocales}
      />
      <ListLayout posts={posts} title={title} pageNumber={pageNumber} pageSize={POSTS_PER_PAGE} />
    </>
  )
}
