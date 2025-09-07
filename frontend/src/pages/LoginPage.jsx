import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAuth } from '../hooks/useAuthContext.jsx'
import { Eye, EyeOff, LogIn, Building2 } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'

/**
 * Page de connexion
 * Permet aux utilisateurs de s'authentifier dans l'application
 */
const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false)
  const { login, isLoggingIn } = useAuth()
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError
  } = useForm()

  /**
   * Gestion de la soumission du formulaire de connexion
   * @param {Object} data - Données du formulaire
   */
  const onSubmit = async (data) => {
    try {
      await login({
        username: data.username,
        password: data.password
      })
    } catch (error) {
      // Gestion des erreurs de connexion
      const errorMessage = error.response?.data?.message || 'Erreur de connexion'
      
      if (error.response?.status === 401) {
        setError('root', {
          type: 'manual',
          message: 'Nom d\'utilisateur ou mot de passe incorrect'
        })
      } else {
        setError('root', {
          type: 'manual',
          message: errorMessage
        })
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* En-tête */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-full bg-primary-100">
            <Building2 className="h-8 w-8 text-primary-600" />
          </div>
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            Système RH
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Connectez-vous à votre compte pour accéder à l'application
          </p>
        </div>

        {/* Formulaire de connexion */}
        <div className="card">
          <div className="card-content">
            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
              {/* Champ nom d'utilisateur */}
              <div>
                <label htmlFor="username" className="form-label">
                  Nom d'utilisateur
                </label>
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  className={`form-input ${
                    errors.username ? 'border-red-300 focus:ring-red-500' : ''
                  }`}
                  placeholder="Entrez votre nom d'utilisateur"
                  {...register('username', {
                    required: 'Le nom d\'utilisateur est requis',
                    minLength: {
                      value: 3,
                      message: 'Le nom d\'utilisateur doit contenir au moins 3 caractères'
                    }
                  })}
                />
                {errors.username && (
                  <p className="form-error mt-1">{errors.username.message}</p>
                )}
              </div>

              {/* Champ mot de passe */}
              <div>
                <label htmlFor="password" className="form-label">
                  Mot de passe
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className={`form-input pr-10 ${
                      errors.password ? 'border-red-300 focus:ring-red-500' : ''
                    }`}
                    placeholder="Entrez votre mot de passe"
                    {...register('password', {
                      required: 'Le mot de passe est requis',
                      minLength: {
                        value: 6,
                        message: 'Le mot de passe doit contenir au moins 6 caractères'
                      }
                    })}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="form-error mt-1">{errors.password.message}</p>
                )}
              </div>

              {/* Erreur générale */}
              {errors.root && (
                <div className="rounded-md bg-red-50 p-4">
                  <p className="text-sm text-red-800">{errors.root.message}</p>
                </div>
              )}

              {/* Bouton de connexion */}
              <button
                type="submit"
                disabled={isLoggingIn}
                className="btn btn-primary btn-lg w-full flex items-center justify-center space-x-2"
              >
                {isLoggingIn ? (
                  <LoadingSpinner size="sm" color="white" />
                ) : (
                  <LogIn className="h-4 w-4" />
                )}
                <span>{isLoggingIn ? 'Connexion...' : 'Se connecter'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Informations de démonstration */}
        <div className="card bg-blue-50 border-blue-200">
          <div className="card-content">
            <h3 className="text-sm font-medium text-blue-900 mb-2">
              Compte de démonstration
            </h3>
            <div className="text-xs text-blue-800 space-y-1">
              <p><strong>Utilisateur :</strong> admin</p>
              <p><strong>Mot de passe :</strong> admin123</p>
              <p className="text-blue-600 mt-2">
                Utilisez ces identifiants pour tester l'application
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center">
          <p className="text-xs text-gray-500">
            Système de gestion des ressources humaines
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Développé avec React + Django
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage