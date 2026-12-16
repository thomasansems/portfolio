import Document, { Html, Head, Main, NextScript } from 'next/document'

export default class PortfolioDocument extends Document {
  render() {
    return (
      <Html>
        <Head>
          <noscript>
            <style>{`
              #menu, footer #sound, footer .controls, footer .guide, .journal-tools label { display:none }
              @media(max-width:720px) {
                header .brand { display:none }
                header nav { display:flex;flex-flow:row wrap;position:static;background:none;gap:6px 12px;align-items:center;padding:0;justify-content:flex-start }
                header nav a, header nav .contact, header .languages, header .languages a {font-size:.94rem;letter-spacing:normal;padding:0}
              }
            `}</style>
          </noscript>
          <meta name="theme-color" content="#080808" />
          <link rel="manifest" href="/static/favicons/site.webmanifest" />
          <link
            rel="apple-touch-icon"
            sizes="180x180"
            href="/static/favicons/apple-touch-icon.png"
          />
          <link rel="icon" type="image/svg+xml" href="/orbit/mark.svg" />
          <link
            rel="preload"
            href="/orbit/fonts/inter.woff2"
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    )
  }
}
