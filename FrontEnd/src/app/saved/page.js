'use client'

import Link from 'next/link'
import ArticleCard from '../../components/ArticleCard'
import { useNewsPortal } from '../../context/NewsPortalContext'

export default function SavedPage() {
  const { savedArticles, isBookmarked, toggleBookmark } = useNewsPortal()

  return (
    <main className="container page-main">
      <div className="masthead">
        <p>
          <Link href="/">&larr; Back to Feed</Link>
        </p>
        <h1>Saved Education Briefs</h1>
        <p className="muted">
          Bookmarked announcements, exam notices, and policy summaries stored locally in your
          browser ({savedArticles.length} {savedArticles.length === 1 ? 'saved brief' : 'saved briefs'}).
        </p>
      </div>

      {savedArticles.length === 0 ? (
        <section className="card">
          <h2>No saved briefs yet</h2>
          <p className="muted">
            Click the Save button on any education news card to keep important exam dates,
            scholarship updates, or policy notes handy.
          </p>
          <Link href="/" className="btn btn-primary">
            Explore Latest Briefs
          </Link>
        </section>
      ) : (
        <section className="article-grid" aria-label="Saved Education Briefs List">
          {savedArticles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              isBookmarked={isBookmarked(article.id)}
              onToggleBookmark={toggleBookmark}
            />
          ))}
        </section>
      )}
    </main>
  )
}
