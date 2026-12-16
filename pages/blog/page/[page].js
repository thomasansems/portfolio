import Blog, { POSTS_PER_PAGE } from '../../blog'
import { getAllFilesFrontMatter } from '@/lib/mdx'

async function listing(locale, defaultLocale) {
  return getAllFilesFrontMatter('blog', locale === defaultLocale ? '' : locale)
}
export async function getStaticPaths({ locales, defaultLocale }) {
  const paths = await Promise.all(
    locales.map(async (locale) => {
      const posts = await listing(locale, defaultLocale)
      return Array.from(
        { length: Math.max(0, Math.ceil(posts.length / POSTS_PER_PAGE) - 1) },
        (_, i) => ({ locale, params: { page: String(i + 2) } })
      )
    })
  )
  return { paths: paths.flat(), fallback: false }
}
export async function getStaticProps({ locale, locales, defaultLocale, params }) {
  const pageNumber = Number(params.page)
  const all = await Promise.all(locales.map((l) => listing(l, defaultLocale)))
  const posts = all[locales.indexOf(locale)]
  const availableLocales = locales.filter(
    (l, i) => all[i].length > (pageNumber - 1) * POSTS_PER_PAGE
  )
  return { props: { locale, posts, availableLocales, pageNumber } }
}
export default Blog
