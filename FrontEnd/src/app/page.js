'use client'

import { useMemo, useState } from 'react'
import ArticleCard from '../components/ArticleCard'
import FeaturedArticle from '../components/FeaturedArticle'
import { useNewsPortal } from '../context/NewsPortalContext'
import { formatPublishedDate, stripMarkdown } from '../lib/articleUtils'

export default function HomePage() {
  const {
    articles,
    loading,
    error,
    lastSynced,
    reload,
    isBookmarked,
    toggleBookmark,
  } = useNewsPortal()

  const [searchQuery, setSearchQuery] = useState('')

  const filteredArticles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return articles

    return articles.filter((article) => {
      const titleMatch = article.formatted_title.toLowerCase().includes(query)
      const bodyMatch = stripMarkdown(article.formatted_content).toLowerCase().includes(query)
      return titleMatch || bodyMatch
    })
  }, [articles, searchQuery])

  const isDefaultFeedView = searchQuery.trim() === ''
  const leadArticle = isDefaultFeedView && filteredArticles.length > 0 ? filteredArticles[0] : null
  const listArticles = leadArticle ? filteredArticles.slice(1) : filteredArticles

  return (
    <main className="container page-main">
      <section className="masthead">
        <p className="eyebrow">Today&apos;s Education Dispatch</p>
        <h1>Verified Education News &amp; Policy Briefs</h1>
        <p className="muted">
          Curated updates on national exams, school curricula, university announcements, and
          scholarships—distilled for students and educators.
        </p>
        {lastSynced && (
          <p className="muted">Last synced: {formatPublishedDate(lastSynced.toISOString())}</p>
        )}
      </section>

      {error && articles.length > 0 && (
        <section className="notice notice-error" aria-label="Refresh Error Notice">
          <span>Could not refresh articles: {error}</span>
          <button type="button" className="btn btn-primary" onClick={reload}>
            Retry
          </button>
        </section>
      )}

      <section className="toolbar" aria-label="Search articles">
        <div className="search-row">
          <input
            id="article-search"
            type="search"
            className="input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search headlines, exams, schemes, or institutions…"
            aria-label="Search education news articles"
          />
          {searchQuery && (
            <button type="button" className="btn" onClick={() => setSearchQuery('')}>
              Clear
            </button>
          )}
        </div>
      </section>

      {loading ? (
        <p className="muted">Loading education news briefs…</p>
      ) : error && articles.length === 0 ? (
        <section className="card">
          <h2>Unable to Reach FastAPI Backend</h2>
          <p>
            Could not fetch articles from <code>GET http://127.0.0.1:8000/api/articles</code>. Make
            sure your FastAPI server is running locally.
          </p>
          <p className="muted">{error}</p>
          <div className="detail-actions">
            <button type="button" className="btn btn-primary" onClick={reload}>
              Retry Connection
            </button>
          </div>
        </section>
      ) : filteredArticles.length === 0 ? (
        <section className="card">
          <h2>{articles.length === 0 ? 'No published articles yet' : 'No matching education briefs'}</h2>
          <p className="muted">
            {articles.length === 0
              ? 'Once the pipeline formats and publishes education articles, they will appear here automatically.'
              : 'Try adjusting your search keywords.'}
          </p>
          {searchQuery && (
            <button type="button" className="btn btn-primary" onClick={() => setSearchQuery('')}>
              Clear Search
            </button>
          )}
        </section>
      ) : (
        <>
          {leadArticle && (
            <FeaturedArticle
              article={leadArticle}
              isBookmarked={isBookmarked(leadArticle.id)}
              onToggleBookmark={toggleBookmark}
            />
          )}

          {listArticles.length > 0 && (
            <section aria-label="Education News Feed">
              <div className="section-header">
                <h2>{leadArticle ? 'More Education Briefs' : 'Matching Briefs'}</h2>
                <span className="muted">
                  Showing {listArticles.length} {listArticles.length === 1 ? 'story' : 'stories'}
                </span>
              </div>

              <div className="article-grid">
                {listArticles.map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    isBookmarked={isBookmarked(article.id)}
                    onToggleBookmark={toggleBookmark}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  )
}
