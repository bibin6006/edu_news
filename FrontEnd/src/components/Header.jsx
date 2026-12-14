'use client'

import Link from 'next/link'
import { useNewsPortal } from '../context/NewsPortalContext'

export default function Header() {
  const { articles, refreshing, error, refresh, savedCount } = useNewsPortal()

  const statusText = error
    ? 'API Offline'
    : `${articles.length} ${articles.length === 1 ? 'Brief' : 'Briefs'} Live`

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div>
          <Link href="/" className="brand-title">
            EduBrief Portal
          </Link>
          <p className="brand-subtitle">Education Policy, Exams &amp; Campus Dispatch</p>
        </div>

        <nav className="main-nav" aria-label="Primary Navigation">
          <span className="status-pill">{statusText}</span>
          <Link href="/">Feed</Link>
          <Link href="/saved">Saved ({savedCount})</Link>
          <button type="button" className="btn" onClick={refresh} disabled={refreshing}>
            {refreshing ? 'Syncing…' : 'Refresh'}
          </button>
        </nav>
      </div>
    </header>
  )
}
