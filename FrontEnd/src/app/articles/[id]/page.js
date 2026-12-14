'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import MarkdownRenderer from '../../../components/MarkdownRenderer'
import { useNewsPortal } from '../../../context/NewsPortalContext'
import { fetchArticleById } from '../../../lib/articlesApi'
import { estimateReadingTime, formatPublishedDate, getSourceDomain } from '../../../lib/articleUtils'

export default function ArticleDetailPage() {
  const params = useParams()
  const id = params?.id
  const { loading, getArticleById, savedArticles, isBookmarked, toggleBookmark } = useNewsPortal()
  const [fetchedArticle, setFetchedArticle] = useState(null)
  const [fetchingSingle, setFetchingSingle] = useState(false)
  const [copied, setCopied] = useState(false)

  const cachedArticle =
    getArticleById(id) || savedArticles.find((item) => String(item.id) === String(id)) || null
  const article = cachedArticle || fetchedArticle

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [id])

  useEffect(() => {
    if (loading || cachedArticle || !id) return

    const controller = new AbortController()
    setFetchingSingle(true)

    fetchArticleById(id, controller.signal)
      .then((data) => setFetchedArticle(data))
      .catch(() => {})
      .finally(() => setFetchingSingle(false))

    return () => controller.abort()
  }, [id, loading, cachedArticle])

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard API may be unavailable in non-HTTPS contexts
    }
  }

  if ((loading || fetchingSingle) && !article) {
    return (
      <main className="container page-main">
        <p className="muted">Loading education brief…</p>
      </main>
    )
  }

  if (!article) {
    return (
      <main className="container page-main">
        <div className="card">
          <p className="eyebrow">Brief #{id}</p>
          <h1 className="page-title">Article Not Found</h1>
          <p className="muted">
            This education news brief could not be located. It may not be published yet or the
            backend may be offline.
          </p>
          <Link href="/" className="btn btn-primary">
            Back to News Feed
          </Link>
        </div>
      </main>
    )
  }

  const readTime = estimateReadingTime(article.formatted_content)
  const domain = getSourceDomain(article.source_url)
  const publishDate = formatPublishedDate(article.published_date || article.original_published_at)

  return (
    <main className="container page-main">
      <div className="detail-topbar">
        <Link href="/">&larr; All Education Briefs</Link>
        <div className="detail-actions">
          <button type="button" className="btn" onClick={handleCopyLink}>
            {copied ? 'Link Copied' : 'Share'}
          </button>
          <button
            type="button"
            className={`btn ${isBookmarked(article.id) ? 'btn-active' : ''}`}
            onClick={() => toggleBookmark(article)}
          >
            {isBookmarked(article.id) ? 'Saved' : 'Save Brief'}
          </button>
        </div>
      </div>

      <article className="card">
        <header className="masthead">
          <div className="card-meta">
            <span>Brief #{article.id}</span>
          </div>
          <h1>{article.formatted_title}</h1>
          <div className="card-meta">
            <span>
              Published {publishDate} &bull; {readTime}
            </span>
            {article.source_url && (
              <a href={article.source_url} target="_blank" rel="noopener noreferrer">
                Source: {domain}
              </a>
            )}
          </div>
        </header>

        <MarkdownRenderer content={article.formatted_content} />

        {article.source_url && (
          <section className="source-box">
            <p className="eyebrow">Official Source Verification</p>
            <p>
              Read the original government press release on <strong>{domain}</strong>.
            </p>
            <a
              href={article.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              View Original Release
            </a>
          </section>
        )}
      </article>
    </main>
  )
}
