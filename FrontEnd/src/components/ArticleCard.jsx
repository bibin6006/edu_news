'use client'

import Link from 'next/link'
import {
  estimateReadingTime,
  formatPublishedDate,
  getSourceDomain,
  stripMarkdown,
} from '../lib/articleUtils'

export default function ArticleCard({ article, isBookmarked, onToggleBookmark }) {
  const preview = stripMarkdown(article.formatted_content).slice(0, 165)
  const readTime = estimateReadingTime(article.formatted_content)
  const domain = getSourceDomain(article.source_url)
  const publishDate = formatPublishedDate(article.published_date || article.original_published_at)

  return (
    <article className="card">
      <div>
        <div className="card-meta">
          <span>Brief #{article.id}</span>
          <button
            type="button"
            className={`btn ${isBookmarked ? 'btn-active' : ''}`}
            onClick={() => onToggleBookmark(article)}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark article'}
          >
            {isBookmarked ? 'Saved' : 'Save'}
          </button>
        </div>

        <h3>
          <Link href={`/articles/${article.id}`}>{article.formatted_title}</Link>
        </h3>

        <p className="muted">
          {preview}
          {preview.length >= 165 ? '…' : ''}
        </p>
      </div>

      <div>
        <div className="card-meta">
          <span>Published {publishDate}</span>
          <span>{readTime}</span>
        </div>

        <div className="card-actions">
          {article.source_url ? (
            <a href={article.source_url} target="_blank" rel="noopener noreferrer">
              {domain}
            </a>
          ) : (
            <span className="muted">{domain}</span>
          )}
          <Link href={`/articles/${article.id}`}>Read brief &rarr;</Link>
        </div>
      </div>
    </article>
  )
}
