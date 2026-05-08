import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'

export default function Layout({ children }) {
  return (
    <div className="min-h-screen hero-gradient px-6 pb-16">
      <div className="mx-auto max-w-6xl">
        <Navbar />
        {children}
        <Footer />
      </div>
    </div>
  )
}
