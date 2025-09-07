import { useState, useEffect, createContext, useContext } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getCurrentUser, login as apiLogin, logout as apiLogout } from '../services/api'
import toast from 'react-hot-toast'

// Contexte d'authentification
const AuthContext = createContext({})

/**
 * Provider d'authentification
 * Gère l'état global de l'authentification dans l'application
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [isInitialized, setIsInitialized] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const queryClient = useQueryClient()

  // Initialisation unique au montage du composant
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setIsLoading(true)
        const userData = await getCurrentUser()
        if (userData?.user) {
          setUser(userData.user)
        }
      } catch (error) {
        console.log('Utilisateur non connecté')
        setUser(null)
      } finally {
        setIsLoading(false)
        setIsInitialized(true)
      }
    }

    if (!isInitialized) {
      initializeAuth()
    }
  }, [isInitialized])

  // États pour les mutations
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  /**
   * Fonction de connexion
   * @param {Object} credentials - Identifiants de connexion
   * @param {string} credentials.username - Nom d'utilisateur
   * @param {string} credentials.password - Mot de passe
   */
  const login = async (credentials) => {
    try {
      setIsLoggingIn(true)
      const data = await apiLogin(credentials)
      setUser(data.user)
      queryClient.setQueryData(['currentUser'], data)
      toast.success('Connexion réussie !')
      return data
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur de connexion'
      toast.error(message)
      throw error
    } finally {
      setIsLoggingIn(false)
    }
  }

  /**
   * Fonction de déconnexion
   */
  const logout = async () => {
    try {
      setIsLoggingOut(true)
      await apiLogout()
      setUser(null)
      queryClient.clear() // Vider tout le cache
      toast.success('Déconnexion réussie')
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error)
      // Même en cas d'erreur, on déconnecte l'utilisateur côté client
      setUser(null)
      queryClient.clear()
    } finally {
      setIsLoggingOut(false)
    }
  }

  /**
   * Fonction pour rafraîchir les données utilisateur
   */
  const refreshUser = async () => {
    try {
      const userData = await getCurrentUser()
      if (userData?.user) {
        setUser(userData.user)
      }
    } catch (error) {
      console.error('Erreur lors du rafraîchissement:', error)
      setUser(null)
    }
  }

  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
    refreshUser,
    isLoggingIn,
    isLoggingOut,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

/**
 * Hook personnalisé pour utiliser le contexte d'authentification
 * @returns {Object} Contexte d'authentification
 */
export const useAuth = () => {
  const context = useContext(AuthContext)
  
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider')
  }
  
  return context
}

/**
 * Hook pour obtenir les informations de profil utilisateur
 * @returns {Object} Informations de profil
 */
export const useUserProfile = () => {
  const { user } = useAuth()
  
  return {
    fullName: user ? `${user.first_name} ${user.last_name}`.trim() || user.username : '',
    initials: user ? (
      user.first_name && user.last_name 
        ? `${user.first_name[0]}${user.last_name[0]}`.toUpperCase()
        : user.username[0]?.toUpperCase() || '?'
    ) : '?',
    email: user?.email || '',
    username: user?.username || '',
  }
}