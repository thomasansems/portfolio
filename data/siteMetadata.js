const siteMetadata = {
  title: {
    en: 'Thomas Ansems — Web architect & creative developer',
    nl: 'Thomas Ansems — Webarchitect en creatief ontwikkelaar',
  },
  author: 'Thomas Ansems',
  headerTitle: { en: 'Thomas Ansems', nl: 'Thomas Ansems' },
  description: {
    en: 'Thomas Ansems, a web architect and creative developer in the Netherlands building web applications, AI tools and interactive 3D experiments.',
    nl: 'Thomas Ansems, webarchitect en creatief ontwikkelaar uit Nederland. Ik bouw webapplicaties, AI-tools en interactieve 3D-experimenten.',
  },
  language: 'en-us',
  theme: 'system', // system, dark or light
  siteUrl: 'https://www.thomasansems.nl',
  siteRepo: 'https://github.com/thomasansems/portfolio',
  siteLogo: '/static/images/me.jpeg',
  image: '/static/images/me.jpeg',
  socialBanner: '/static/images/orbit-share.jpg',
  email: 'me@thomasansems.nl',
  mail: 'mailto:me@thomasansems.nl',
  github: 'https://github.com/thomasansems',
  linkedin: 'https://www.linkedin.com/in/thomas-ansems-16214319/',
  locale: 'en-US',
  analytics: {
    // If you want to use an analytics provider you have to add it to the
    // content security policy in the `next.config.js` file.
    // supports plausible, simpleAnalytics, umami or googleAnalytics
    plausibleDataDomain: '', // e.g. tailwind-nextjs-starter-blog.vercel.app
    simpleAnalytics: false, // true or false
    umamiWebsiteId: '', // e.g. 123e4567-e89b-12d3-a456-426614174000
    googleAnalyticsId: '', // e.g. UA-000000-2 or G-XXXXXXX
  },
}

module.exports = siteMetadata
