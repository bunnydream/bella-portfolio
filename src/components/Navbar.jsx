import { useState, useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Navbar() {
  const [resumeUrl, setResumeUrl] = useState('#')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    async function fetchResume() {
      const { data } = await supabase
        .from('site_settings')
        .select('value')
        .eq('key', 'resume_url')
        .single()
      if (data?.value) setResumeUrl(data.value)
    }
    fetchResume()
  }, [])

  const linkClass = ({ isActive }) =>
    `text-sm tracking-widest uppercase transition-all duration-200 hover:opacity-60 ${
      isActive ? 'border-b border-ink' : ''
    }`

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-cream/90 backdrop-blur-sm border-b border-ink/10">
      <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <Link to="/" className="font-serif text-xl font-bold text-ink tracking-tight">
          BB
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-10">
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/about" className={linkClass}>About</NavLink>
          <NavLink to="/other-work" className={linkClass}>B-Sides</NavLink>
          {resumeUrl !== '#' ? (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm tracking-widest uppercase transition-all duration-200 hover:opacity-60"
            >
              Resume
            </a>
          ) : (
            <span className="text-sm tracking-widest uppercase text-ink/30">Resume</span>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden flex flex-col gap-1.5 p-1"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span className={`block w-6 h-px bg-ink transition-all duration-200 ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
          <span className={`block w-6 h-px bg-ink transition-all duration-200 ${menuOpen ? 'opacity-0' : ''}`} />
          <span className={`block w-6 h-px bg-ink transition-all duration-200 ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-cream border-t border-ink/10 px-6 py-6 flex flex-col gap-6">
          <NavLink to="/" end className={linkClass} onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/about" className={linkClass} onClick={() => setMenuOpen(false)}>About</NavLink>
          <NavLink to="/other-work" className={linkClass} onClick={() => setMenuOpen(false)}>B-Sides</NavLink>
          {resumeUrl !== '#' && (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm tracking-widest uppercase hover:opacity-60"
            >
              Resume
            </a>
          )}
        </div>
      )}
    </nav>
  )
}
