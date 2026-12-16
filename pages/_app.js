import '@/css/orbit.css'
import '@/css/portfolio.css'
import Head from 'next/head'
import LayoutWrapper from '@/components/LayoutWrapper'

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </Head>
      <LayoutWrapper projectId={pageProps.projectId} availableLocales={pageProps.availableLocales}>
        <Component {...pageProps} />
      </LayoutWrapper>
    </>
  )
}
