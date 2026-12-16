import { useState } from 'react'
import { PageSEO } from '@/components/SEO'
import { Social } from '@/components/Portrait'
import meta from '@/data/siteMetadata'

export async function getStaticProps({ locale }) {
  return { props: { locale } }
}
export default function Contact({ locale }) {
  const nl = locale === 'nl'
  const [message, setMessage] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(meta.email)
      setMessage(nl ? 'Gekopieerd' : 'Copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(document.querySelector('.email'))
      window.getSelection().removeAllRanges()
      window.getSelection().addRange(range)
      setMessage(nl ? 'E-mailadres geselecteerd' : 'Email selected')
    }
    setTimeout(() => setMessage(''), 2200)
  }
  return (
    <>
      <PageSEO
        title="Contact"
        description={
          nl
            ? 'Neem contact op met Thomas Ansems voor webarchitectuur, AI-projecten en interactieve websites.'
            : 'Contact Thomas Ansems about web architecture, AI projects and interactive websites.'
        }
      />
      <h1 className="display-title">{nl ? 'Contact' : 'Get in touch'}</h1>
      <a href={meta.mail} className="email">
        {meta.email}
      </a>
      <div className="links">
        <button onClick={copy} aria-live="polite">
          {message || (nl ? 'Kopieer e-mailadres' : 'Copy email')}
        </button>
        <Social />
      </div>
    </>
  )
}
