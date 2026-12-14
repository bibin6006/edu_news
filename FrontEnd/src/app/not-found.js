import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="container page-main">
      <div className="card">
        <p className="eyebrow">404</p>
        <h1 className="page-title">Page Not Found</h1>
        <p className="muted">The page you requested does not exist on the EduBrief portal.</p>
        <Link href="/" className="btn btn-primary">
          Return to News Feed
        </Link>
      </div>
    </main>
  )
}
