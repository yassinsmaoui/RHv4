import { clsx } from 'clsx'

/**
 * Composant LoadingSpinner
 * Affiche un indicateur de chargement animé
 */
const LoadingSpinner = ({ 
  size = 'md', 
  className = '', 
  color = 'primary',
  text = null 
}) => {
  // Classes CSS selon la taille
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
    xl: 'h-12 w-12'
  }

  // Classes CSS selon la couleur
  const colorClasses = {
    primary: 'text-primary-600',
    white: 'text-white',
    gray: 'text-gray-600',
    success: 'text-green-600',
    danger: 'text-red-600',
    warning: 'text-yellow-600'
  }

  return (
    <div className={clsx('flex items-center justify-center', className)}>
      <div className="flex items-center space-x-2">
        {/* Spinner SVG */}
        <svg
          className={clsx(
            'animate-spin',
            sizeClasses[size],
            colorClasses[color]
          )}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        
        {/* Texte optionnel */}
        {text && (
          <span className={clsx(
            'text-sm font-medium',
            colorClasses[color]
          )}>
            {text}
          </span>
        )}
      </div>
    </div>
  )
}

export default LoadingSpinner