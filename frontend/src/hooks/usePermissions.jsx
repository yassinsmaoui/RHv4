import { useAuth } from './useAuthContext'

/**
 * Hook pour vérifier si l'utilisateur a certaines permissions
 * @param {Array<string>} requiredPermissions - Permissions requises
 * @returns {boolean} True si l'utilisateur a les permissions
 */
export const usePermissions = (requiredPermissions = []) => {
  const { user } = useAuth()
  
  if (!user || !requiredPermissions.length) {
    return true // Pas de permissions requises ou utilisateur non connecté
  }
  
  // Ici, vous pouvez implémenter votre logique de permissions
  // Par exemple, vérifier si l'utilisateur est admin ou a des rôles spécifiques
  const userPermissions = user.permissions || []
  
  return requiredPermissions.every(permission => 
    userPermissions.includes(permission)
  )
}

/**
 * Hook pour vérifier si l'utilisateur est administrateur
 * @returns {boolean} True si l'utilisateur est admin
 */
export const useIsAdmin = () => {
  const { user } = useAuth()
  return user?.is_staff || user?.is_superuser || false
}