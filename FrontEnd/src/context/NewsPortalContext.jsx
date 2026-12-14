'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { fetchArticles } from '../lib/articlesApi'

const STORAGE_KEY = 'edubrief_saved_articles_v1'

const NewsPortalContext = createContext(null)

function sortByPublishedDesc(data) {
  return [...data].sort((a, b) => {
    const rawA = a.original_published_at || a.published_date
    const rawB = b.original_published_at || b.published_date
    const timeA = rawA ? new Date(rawA).getTime() : 0
    const timeB = rawB ? new Date(rawB).getTime() : 0
    return timeB - timeA || Number(b.id) - Number(a.id)
  })
}

export function NewsPortalProvider({ children }) {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)
  const [lastSynced, setLastSynced] = useState(null)
  const abortRef = useRef(null)

  const [savedArticles, setSavedArticles] = useState([])
  const [bookmarksLoaded, setBookmarksLoaded] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      const parsed = raw ? JSON.parse(raw) : []
      if (Array.isArray(parsed)) {
        setSavedArticles(parsed)
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setBookmarksLoaded(true)
    }
  }, [])

  useEffect(() => {
    if (!bookmarksLoaded) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedArticles))
    } catch {
      // Ignore storage quota errors
    }
  }, [savedArticles, bookmarksLoaded])

  const loadArticles = useCallback(async ({ silent = false } = {}) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    if (silent) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }
    setError(null)

    try {
      const data = await fetchArticles(controller.signal)
      setArticles(sortByPublishedDesc(data))
      setLastSynced(new Date())
    } catch (err) {
      if (err.name === 'AbortError') return
      setError(err.message || 'Unable to connect to the education news backend.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadArticles()
    return () => abortRef.current?.abort()
  }, [loadArticles])

  const getArticleById = useCallback(
    (id) => articles.find((article) => String(article.id) === String(id)) || null,
    [articles],
  )

  const isBookmarked = useCallback(
    (articleId) => savedArticles.some((item) => String(item.id) === String(articleId)),
    [savedArticles],
  )

  const toggleBookmark = useCallback((article) => {
    if (!article || article.id == null) return
    setSavedArticles((prev) => {
      const exists = prev.some((item) => String(item.id) === String(article.id))
      if (exists) {
        return prev.filter((item) => String(item.id) !== String(article.id))
      }
      return [article, ...prev]
    })
  }, [])

  const value = useMemo(
    () => ({
      articles,
      loading,
      refreshing,
      error,
      lastSynced,
      refresh: () => loadArticles({ silent: articles.length > 0 }),
      reload: () => loadArticles({ silent: false }),
      getArticleById,
      savedArticles,
      savedCount: savedArticles.length,
      isBookmarked,
      toggleBookmark,
    }),
    [
      articles,
      loading,
      refreshing,
      error,
      lastSynced,
      loadArticles,
      getArticleById,
      savedArticles,
      isBookmarked,
      toggleBookmark,
    ],
  )

  return <NewsPortalContext.Provider value={value}>{children}</NewsPortalContext.Provider>
}

export function useNewsPortal() {
  const ctx = useContext(NewsPortalContext)
  if (!ctx) {
    throw new Error('useNewsPortal must be used within a NewsPortalProvider')
  }
  return ctx
}
