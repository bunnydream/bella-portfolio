import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const navItems = [
  { to: '/admin', label: '🏠 Home Page', end: true },
  { to: '/admin/case-studies', label: '📁 Case Studies' },
  { to: '/admin/about', label: '👤 About Page' },
  { to: '/admin/other-work', label: '🎨 B-Sides Gallery' },
  { to: '/admin/resume', label: '📄 Resume PDF' },
]

export default function AdminLayout() {
  const { signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen bg-sand flex">
      {/* Sidebar */}
      <aside className="w-64 bg-ink text-cream flex flex-col fixed h-full">
        <div className="p-6 border-b border-white/10">
          <h1 className="font-serif text-xl font-bold">Bella's CMS</h1>
          <p className="text-white/50 text-xs font-sans mt-1">Portfolio Admin Panel</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `block px-4 py-3 rounded-lg font-sans text-sm transition-all duration-150 ${
                  isActive
                    ? 'bg-white/15 text-cream font-medium'
                    : 'text-white/60 hover:bg-white/10 hover:text-cream'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="block px-4 py-2 rounded-lg font-sans text-sm text-white/50 hover:text-cream hover:bg-white/10 transition-all mb-2"
          >
            🌐 View Live Site
          </a>
          <button
            onClick={handleSignOut}
            className="w-full px-4 py-3 rounded-lg font-sans text-sm text-white/60 hover:bg-rust/30 hover:text-cream transition-all text-left"
          >
            🚪 Log Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-64 p-8 min-h-screen">
        <Outlet />
      </main>
    </div>
  )
}
