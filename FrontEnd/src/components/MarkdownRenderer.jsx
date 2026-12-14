'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { sanitizeUrl } from '../lib/articleUtils'

const markdownComponents = {
  a: ({ href, children, ...props }) => {
    const safeHref = sanitizeUrl(href)
    if (!safeHref) {
      return <span>{children}</span>
    }
    return (
      <a href={safeHref} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
      </a>
    )
  },
}

export default function MarkdownRenderer({ content }) {
  if (!content) {
    return (
      <p className="muted">
        No formatted markdown body is available for this brief. Please refer to the original source link.
      </p>
    )
  }

  return (
    <div className="article-body">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
