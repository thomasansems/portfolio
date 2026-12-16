import Document, { Html, Head, Main, NextScript } from 'next/document'

export default class PortfolioDocument extends Document {
  render() {
    return (
      <Html>
        <Head>
          <noscript>
            <style>{`
              button, footer .controls, footer .guide, .journal-tools label { display:none !important }
              #content, #reader, .intro, .spark { animation:none !important }
              #universe #sky {
                inset:auto; height:auto; top:48%; left:71%; transform:translate(-50%, -50%);
                width:min(100vw,164vh); aspect-ratio:3/2; background:url(/orbit/posters/0.webp) center/contain no-repeat;
              }
              @media(max-aspect-ratio:1/1) {
                #universe #sky { top:32%; left:56%; width:min(173vw,95vh) }
              }
              @media(max-width:720px) {
                header .brand { display:none }
                header nav { display:flex;flex-flow:row wrap;position:static;background:none;gap:6px 12px;align-items:center;padding:0;justify-content:flex-start }
                header nav a, header nav .contact, header .languages, header .languages a {font-size:.94rem;letter-spacing:normal;padding:0}
              }
            `}</style>
          </noscript>
          {process.env.VERCEL_ENV === 'production' && (
            <script
              defer
              data-website-id="6aec0525-8659-4bcc-9073-84f6c516d687"
              data-domains="www.thomasansems.nl,thomasansems.nl"
              src="https://umami-one-gray.vercel.app/umami.js"
            />
          )}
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
