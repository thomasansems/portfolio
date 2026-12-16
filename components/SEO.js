import Head from 'next/head'
import { useRouter } from 'next/router'
import meta from '@/data/siteMetadata'

export function PageSEO({
  title,
  description,
  image,
  availableLocales,
  post,
  project,
  noindex = false,
}) {
  const { locale, locales, asPath } = useRouter()
  const path = asPath.split(/[?#]/)[0].replace(/\/$/, '')
  const url = (lang) =>
    meta.siteUrl + (lang === 'nl' ? '/nl' : '') + (path || (lang === 'en' ? '/' : ''))
  const canonical = url(locale)
  const lang = locale === 'nl' ? 'nl-NL' : 'en-GB'
  const languages = availableLocales || locales
  const name = title ? title + ' — Thomas Ansems' : meta.title[locale]
  const summary = description || meta.description[locale]
  const cover = new URL(image || meta.socialBanner, meta.siteUrl).href
  const person = {
    '@type': 'Person',
    '@id': meta.siteUrl + '/#thomas',
    name: meta.author,
    url: meta.siteUrl + '/',
    jobTitle: locale === 'nl' ? 'Webarchitect' : 'Web architect',
    image: meta.siteUrl + meta.image,
    sameAs: [meta.github, meta.linkedin],
  }
  const schema = {
    '@context': 'https://schema.org',
    '@type': post
      ? 'BlogPosting'
      : project
      ? 'CreativeWork'
      : path === '/blog'
      ? 'Blog'
      : path === '/about'
      ? 'ProfilePage'
      : path
      ? 'WebPage'
      : 'WebSite',
    name,
    description: summary,
    url: canonical,
    inLanguage: lang,
    image: cover,
    author: person,
    ...(path === '/about' ? { mainEntity: person } : {}),
    ...(post
      ? {
          headline: title,
          datePublished: post.date,
          dateModified: post.lastmod || post.date,
          keywords: post.tags,
          mainEntityOfPage: canonical,
          publisher: person,
        }
      : {}),
  }
  return (
    <Head>
      <title>{name}</title>
      <meta name="description" content={summary} />
      <meta name="author" content={meta.author} />
      {noindex && <meta name="robots" content="noindex" />}
      {!noindex && <link rel="canonical" href={canonical} />}
      {!noindex &&
        languages.map((l) => <link key={l} rel="alternate" hrefLang={l} href={url(l)} />)}
      {!noindex && (
        <link
          rel="alternate"
          hrefLang="x-default"
          href={url(languages.includes('en') ? 'en' : locale)}
        />
      )}
      <link
        rel="alternate"
        type="application/rss+xml"
        href={meta.siteUrl + (locale === 'nl' ? '/feed.nl.xml' : '/feed.xml')}
        title={'Thomas Ansems · ' + locale.toUpperCase()}
      />
      <meta property="og:type" content={post ? 'article' : 'website'} />
      <meta property="og:title" content={name} />
      <meta property="og:site_name" content={meta.author} />
      <meta property="og:url" content={canonical} />
      <meta property="og:description" content={summary} />
      <meta property="og:locale" content={lang.replace('-', '_')} />
      <meta property="og:image" content={cover} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={name} />
      <meta name="twitter:description" content={summary} />
      <meta name="twitter:image" content={cover} />
      {post && <meta property="article:published_time" content={post.date} />}
      {!noindex && (
        <script
          key="schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
        />
      )}
    </Head>
  )
}
