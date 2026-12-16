/* eslint-disable jsx-a11y/anchor-has-content */
import Link from 'next/link'
export default function CustomLink({ href, ...rest }) {
  if (href?.startsWith('/') && !href.startsWith('//'))
    return (
      <Link href={href} scroll={false}>
        <a {...rest} />
      </Link>
    )
  return <a href={href} {...rest} />
}
