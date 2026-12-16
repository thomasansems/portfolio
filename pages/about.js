import Link from 'next/link'
import Image from 'next/image'
import { PageSEO } from '@/components/SEO'
import { Social, PostLinks } from '@/components/Portrait'
import { getAllFilesFrontMatter } from '@/lib/mdx'
import bmw from '@/data/logos/bmw-group.png'
import centraal from '@/data/logos/centraalbeheer.png'
import workday from '@/data/logos/workday.png'
import prezero from '@/data/logos/pre-zero.png'
import nedap from '@/data/logos/nedap.png'
import viva from '@/data/logos/vivafloors.png'
import connexxion from '@/data/logos/connexxion.png'

export async function getStaticProps({ locale }) {
  const posts = await getAllFilesFrontMatter('blog', locale === 'nl' ? 'nl' : '')
  return { props: { locale, posts: posts.slice(0, 3) } }
}
export default function About({ locale, posts }) {
  const nl = locale === 'nl'
  const title = nl ? 'Over mij' : 'About'
  const lead = nl
    ? 'Als kind wilde ik architect worden. Nu ontwerp ik websites, autonome workflows en AI-agents.'
    : 'As a kid I wanted to be an architect. These days I design websites, autonomous workflows and AI agents.'
  return (
    <>
      <PageSEO title={title} description={lead} />
      <h1 className="display-title about-title">
        {title}
        <span className="portrait">
          <Image
            alt="Thomas Ansems"
            src="/static/images/me.jpeg"
            width={140}
            height={140}
            unoptimized
          />
        </span>
      </h1>
      <p className="lead">{lead}</p>
      <p>
        {nl
          ? 'Ik ben Thomas Ansems, webarchitect en creatief ontwikkelaar uit Nederland. Ik bouwde onder andere de livechat voor BMW en een interactief kerstspel voor Centraal Beheer. In mijn vrije tijd speel ik met licht, beweging en af en toe een ASCII-banaan.'
          : 'I’m Thomas Ansems, a web architect and creative developer in the Netherlands. I’ve built live chat for BMW and a Christmas game for Centraal Beheer. After hours, I play with light, motion and the occasional ASCII banana.'}
      </p>
      <div className="links">
        <Link href="/contact">
          <a>{nl ? 'Neem contact op' : 'Get in touch'}</a>
        </Link>
        <Social />
      </div>
      <h2 className="subhead">{nl ? 'Opdrachtgevers' : 'Clients'}</h2>
      <div className="clients">
        {[
          ['BMW Group', bmw],
          ['Centraal Beheer', centraal],
          ['Workday', workday],
          ['PreZero', prezero],
          ['Nedap', nedap],
          ['Vivafloors', viva],
          ['Connexxion', connexxion],
        ].map(([name, img]) => (
          <Image key={name} src={img} width={176} height={84} alt={name} unoptimized />
        ))}
      </div>
      <h2 className="subhead">{nl ? 'Laatste artikelen' : 'Recent writing'}</h2>
      <PostLinks posts={posts} />
      <div className="links">
        <Link href="/blog">
          <a>{nl ? 'Alle artikelen' : 'All articles'} →</a>
        </Link>
      </div>
    </>
  )
}
