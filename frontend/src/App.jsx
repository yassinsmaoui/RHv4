import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuthContext.jsx'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import EmployeesPage from './pages/EmployeesPage'
import EmployeeFormPage from './pages/EmployeeFormPage'
import EmployeeDetailPage from './pages/EmployeeDetailPage'
import DepartmentsPage from './pages/DepartmentsPage'
import PositionsPage from './pages/PositionsPage'
import LoadingSpinner from './components/LoadingSpinner'

/**
 * Composant principal de l'application
 * Gère le routage et l'authentification
 */
function App() {
  const { user, isLoading } = useAuth()

  // Affichage du spinner pendant le chargement de l'authentification
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  // Si l'utilisateur n'est pas connecté, rediriger vers la page de connexion
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  // Si l'utilisateur est connecté, afficher l'application principale
  return (
    <Layout>
      <Routes>
        {/* Page d'accueil - Dashboard */}
        <Route path="/" element={<DashboardPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        
        {/* Gestion des employés */}
        <Route path="/employees" element={<EmployeesPage />} />
        <Route path="/employees/new" element={<EmployeeFormPage />} />
        <Route path="/employees/:id" element={<EmployeeDetailPage />} />
        <Route path="/employees/:id/edit" element={<EmployeeFormPage />} />
        
        {/* Gestion des départements */}
        <Route path="/departments" element={<DepartmentsPage />} />
        
        {/* Gestion des postes */}
        <Route path="/positions" element={<PositionsPage />} />
        
        {/* Page de connexion (redirection si déjà connecté) */}
        <Route path="/login" element={<Navigate to="/" replace />} />
        
        {/* Route par défaut - redirection vers le dashboard */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

export default App