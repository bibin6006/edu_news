import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <strong>EduBrief</strong> — Verified government &amp; institutional education bulletins
        </div>
        <div className="footer-links">
          <Link href="/">Latest News</Link>
          <Link href="/saved">Saved Briefs</Link>
          <code>API: 127.0.0.1:8000/api/articles</code>
        </div>
      </div>
    </footer>
  )
}
