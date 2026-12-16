/* eslint-disable jsx-a11y/anchor-has-content */
import Link from 'next/link'
import { useRouter } from 'next/router'

const CustomLink = ({ href, ...rest }) => {
  const { locale, defaultLocale } = useRouter()
  // The English homepage is a standalone WebGL document outside the Next.js router.
  if (href === '/' && locale === defaultLocale) return <a href={href} {...rest} />

  return (
    <Link legacyBehavior href={href}>
      <a {...rest} />
    </Link>
  )
}

export default CustomLink
