import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth, useUserProfile } from '../hooks/useAuthContext.jsx'
import {
  Users,
  Building2,
  Briefcase,
  BarChart3,
  Menu,
  X,
  LogOut,
  User,
  Settings
} from 'lucide-react'
import LoadingSpinner from './LoadingSpinner'

/**
 * Composant Layout principal
 * Contient la navigation, l'en-tête et le contenu principal
 */
const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { logout, isLoggingOut } = useAuth()
  const { fullName, initials } = useUserProfile()
  const location = useLocation()
  const navigate = useNavigate()

  // Configuration de la navigation
  const navigation = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: BarChart3,
      current: location.pathname === '/' || location.pathname === '/dashboard'
    },
    {
      name: 'Employés',
      href: '/employees',
      icon: Users,
      current: location.pathname.startsWith('/employees')
    },
    {
      name: 'Départements',
      href: '/departments',
      icon: Building2,
      current: location.pathname.startsWith('/departments')
    },
    {
      name: 'Postes',
      href: '/positions',
      icon: Briefcase,
      current: location.pathname.startsWith('/positions')
    },
  ]

  /**
   * Gestion de la déconnexion
   */
  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login')
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar mobile */}
      <div className={`fixed inset-0 z-50 lg:hidden ${
        sidebarOpen ? 'block' : 'hidden'
      }`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-white shadow-xl">
          <div className="flex h-16 items-center justify-between px-4">
            <h1 className="text-xl font-bold text-gray-900">Système RH</h1>
            <button
              onClick={() => setSidebarOpen(false)}
              className="rounded-md p-2 text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex-1 space-y-1 px-2 py-4">
            {navigation.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`${
                    item.current
                      ? 'nav-link-active'
                      : 'nav-link-inactive'
                  } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
                >
                  <Icon className="mr-3 h-5 w-5 flex-shrink-0" />
                  {item.name}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Sidebar desktop */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-white border-r border-gray-200 shadow-sm">
          <div className="flex h-16 items-center px-4">
            <h1 className="text-xl font-bold text-gray-900">Système RH</h1>
          </div>
          <nav className="flex-1 space-y-1 px-2 py-4">
            {navigation.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`${
                    item.current
                      ? 'nav-link-active'
                      : 'nav-link-inactive'
                  } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
                >
                  <Icon className="mr-3 h-5 w-5 flex-shrink-0" />
                  {item.name}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="lg:pl-64">
        {/* En-tête */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
            {/* Bouton menu mobile */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-md p-2 text-gray-400 hover:text-gray-600"
            >
              <Menu className="h-6 w-6" />
            </button>

            {/* Titre de la page */}
            <div className="flex-1 lg:flex-none">
              <h2 className="text-lg font-semibold text-gray-900">
                {navigation.find(item => item.current)?.name || 'Dashboard'}
              </h2>
            </div>

            {/* Menu utilisateur */}
            <div className="flex items-center space-x-4">
              {/* Informations utilisateur */}
              <div className="hidden sm:flex sm:items-center sm:space-x-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{fullName}</p>
                  <p className="text-xs text-gray-500">Connecté</p>
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-white text-sm font-medium">
                  {initials}
                </div>
              </div>

              {/* Bouton de déconnexion */}
              <button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="btn btn-outline btn-sm flex items-center space-x-2"
                title="Se déconnecter"
              >
                {isLoggingOut ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <LogOut className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">Déconnexion</span>
              </button>
            </div>
          </div>
        </header>

        {/* Contenu de la page */}
        <main className="flex-1">
          <div className="py-6">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default Layout