import './globals.css'
import Footer from '../components/Footer'
import Header from '../components/Header'
import { NewsPortalProvider } from '../context/NewsPortalContext'

export const metadata = {
  title: 'EduBrief — Education News Portal',
  description:
    'EduBrief — Curated, verified education news, policy updates, exam announcements, and scholarship briefs.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <NewsPortalProvider>
          <Header />
          {children}
          <Footer />
        </NewsPortalProvider>
      </body>
    </html>
  )
}

