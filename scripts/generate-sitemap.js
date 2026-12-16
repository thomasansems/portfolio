const fs = require('fs')
const { routes } = require('../.next/prerender-manifest.json')
const { siteUrl } = require('../data/siteMetadata')
const { defaultLocale } = require('../i18n.json')

// Include only pages Next actually built. Each translation has its own canonical URL.
const pages = new Map()
for (const path of Object.keys(routes).sort()) {
  const [, lang, ...parts] = path.split('/')
  const page = parts.join('/')
  if (['404', '500', 'blog/page/1'].includes(page)) continue
  const url =
    siteUrl +
    (lang === defaultLocale ? '' : '/' + lang) +
    (page ? '/' + page : lang === defaultLocale ? '/' : '')
  if (!pages.has(page)) pages.set(page, new Map())
  pages.get(page).set(lang, encodeURI(url))
}
const urls = []
for (const translations of pages.values()) {
  const alternatives = [...translations].map(
    ([lang, url]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${url}"/>`
  )
  alternatives.push(
    `<xhtml:link rel="alternate" hreflang="x-default" href="${
      translations.get(defaultLocale) || translations.values().next().value
    }"/>`
  )
  for (const url of translations.values()) {
    urls.push(`<url><loc>${url}</loc>${alternatives.join('')}</url>`)
  }
}
fs.writeFileSync(
  'public/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>\n`
)
