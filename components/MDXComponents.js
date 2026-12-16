import { useMemo } from 'react'
import { getMDXComponent } from 'mdx-bundler/client'
import Image from './Image'
import CustomLink from './Link'
import Pre from './Pre'
import PostLayout from '@/layouts/PostLayout'

// The legacy Markdown files duplicate their front matter title in the first H1.
const components = { Image, a: CustomLink, pre: Pre, h1: () => null }
export function MDXLayoutRenderer({ mdxSource, ...props }) {
  const Article = useMemo(() => getMDXComponent(mdxSource), [mdxSource])
  return (
    <PostLayout {...props}>
      <Article components={components} />
    </PostLayout>
  )
}
