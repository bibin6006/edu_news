'use client'

import Link from 'next/link'
import {
  estimateReadingTime,
  formatPublishedDate,
  getSourceDomain,
  stripMarkdown,
} from '../lib/articleUtils'

export default function FeaturedArticle({ article, isBookmarked, onToggleBookmark }) {
  if (!article) return null

  const excerpt = stripMarkdown(article.formatted_content).slice(0, 260)
  const readTime = estimateReadingTime(article.formatted_content)
  const domain = getSourceDomain(article.source_url)
  const publishDate = formatPublishedDate(article.published_date || article.original_published_at)

  return (
    <section aria-label="Lead Education Story">
      <article className="card featured-card">
        <div className="card-meta">
          <span className="tag tag-lead">Latest Dispatch</span>
          <span>Published {publishDate}</span>
        </div>

        <h2>
          <Link href={`/articles/${article.id}`}>{article.formatted_title}</Link>
        </h2>

        <p>
          {excerpt}
          {excerpt.length >= 260 ? '…' : ''}
        </p>

        <div className="card-actions">
          <span className="muted">
            {readTime} &bull; Published {publishDate} &bull; Brief #{article.id}
          </span>

          <div className="detail-actions">
            <button
              type="button"
              className={`btn ${isBookmarked ? 'btn-active' : ''}`}
              onClick={() => onToggleBookmark(article)}
              aria-label={isBookmarked ? 'Remove from saved briefs' : 'Save brief for later'}
            >
              {isBookmarked ? 'Saved' : 'Save'}
            </button>
            <Link href={`/articles/${article.id}`} className="btn btn-primary">
              Read Full Brief
            </Link>
            {article.source_url && (
              <a
                href={article.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
              >
                {domain}
              </a>
            )}
          </div>
        </div>
      </article>
    </section>
  )
}
