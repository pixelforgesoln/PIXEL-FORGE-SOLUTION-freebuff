import { CursorGlow, ScrollProgress } from './components/Interactive'
import { AdminApp } from './admin/AdminApp'
import { Contact } from './sections/Contact'
import { Faq } from './sections/Faq'
import { Footer } from './sections/Footer'
import { Hero } from './sections/Hero'
import { Nav } from './sections/Nav'
import { Pricing } from './sections/Pricing'
import { Process } from './sections/Process'
import { Services } from './sections/Services'
import { Work } from './sections/Work'

function isStaffRoute(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/'
  return path === '/admin' || path.startsWith('/admin/')
}

export function App() {
  if (isStaffRoute(window.location.pathname)) return <AdminApp />

  return (
    <>
      <ScrollProgress />
      <CursorGlow />
      <Nav />
      <main id="main">
        <Hero />
        <Services />
        <Work />
        <Process />
        <Pricing />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
