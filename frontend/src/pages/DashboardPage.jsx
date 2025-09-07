import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { 
  Users, 
  Building2, 
  Briefcase, 
  TrendingUp, 
  UserPlus,
  Calendar,
  Activity,
  BarChart3
} from 'lucide-react'
import { employeeService, departmentService, positionService } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import { useAuth } from '../hooks/useAuthContext.jsx'

/**
 * Page du tableau de bord
 * Affiche les statistiques et un aperçu général du système RH
 */
const DashboardPage = () => {
  const { user } = useAuth()

  // Récupération des données avec React Query (optimisé pour éviter les requêtes répétées)
  const { data: employees = [], isLoading: loadingEmployees } = useQuery({
    queryKey: ['employees'],
    queryFn: () => employeeService.getAll(),
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  })

  const { data: departments = [], isLoading: loadingDepartments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  })

  const { data: positions = [], isLoading: loadingPositions } = useQuery({
    queryKey: ['positions'],
    queryFn: () => positionService.getAll(),
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  })

  // S'assurer que les données sont des tableaux
  const employeesArray = Array.isArray(employees) ? employees : []
  const departmentsArray = Array.isArray(departments) ? departments : []
  const positionsArray = Array.isArray(positions) ? positions : []

  // Calcul des statistiques
  const stats = {
    totalEmployees: employeesArray.length,
    totalDepartments: departmentsArray.length,
    totalPositions: positionsArray.length,
    activeEmployees: employeesArray.filter(emp => emp.is_active).length
  }

  // Statistiques par département
  const departmentStats = departmentsArray.map(dept => ({
    name: dept.name,
    employeeCount: employeesArray.filter(emp => emp.department === dept.id).length
  }))

  // Employés récents (derniers ajoutés)
  const recentEmployees = employeesArray.slice(-5).reverse()

  const isLoading = loadingEmployees || loadingDepartments || loadingPositions

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Chargement du tableau de bord..." />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Tableau de bord
          </h1>
          <p className="text-gray-600">
            Bienvenue, {user?.first_name || user?.username} ! Voici un aperçu de votre système RH.
          </p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Calendar className="h-4 w-4" />
          <span>{new Date().toLocaleDateString('fr-FR', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}</span>
        </div>
      </div>

      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total employés */}
        <div className="card hover:shadow-lg transition-shadow">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Employés</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalEmployees}</p>
                <p className="text-sm text-green-600 mt-1">
                  {stats.activeEmployees} actifs
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Total départements */}
        <div className="card hover:shadow-lg transition-shadow">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Départements</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalDepartments}</p>
                <p className="text-sm text-gray-500 mt-1">
                  Unités organisationnelles
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <Building2 className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Total postes */}
        <div className="card hover:shadow-lg transition-shadow">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Postes</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalPositions}</p>
                <p className="text-sm text-gray-500 mt-1">
                  Fonctions disponibles
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Briefcase className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Taux d'activité */}
        <div className="card hover:shadow-lg transition-shadow">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Taux d'activité</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.totalEmployees > 0 
                    ? Math.round((stats.activeEmployees / stats.totalEmployees) * 100)
                    : 0}%
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Employés actifs
                </p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <TrendingUp className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Répartition par département */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-gray-600" />
              <h3 className="card-title">Répartition par département</h3>
            </div>
          </div>
          <div className="card-content">
            {departmentStats.length > 0 ? (
              <div className="space-y-4">
                {departmentStats.map((dept, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 rounded-full bg-primary-500"></div>
                      <span className="text-sm font-medium text-gray-900">
                        {dept.name}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">
                        {dept.employeeCount} employé{dept.employeeCount !== 1 ? 's' : ''}
                      </span>
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-primary-500 h-2 rounded-full"
                          style={{
                            width: `${stats.totalEmployees > 0 
                              ? (dept.employeeCount / stats.totalEmployees) * 100 
                              : 0}%`
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">
                Aucun département trouvé
              </p>
            )}
          </div>
        </div>

        {/* Employés récents */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Activity className="h-5 w-5 text-gray-600" />
                <h3 className="card-title">Employés récents</h3>
              </div>
              <Link 
                to="/employees" 
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                Voir tous
              </Link>
            </div>
          </div>
          <div className="card-content">
            {recentEmployees.length > 0 ? (
              <div className="space-y-3">
                {recentEmployees.map((employee) => (
                  <div key={employee.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-primary-600">
                        {employee.first_name?.[0]}{employee.last_name?.[0]}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {employee.first_name} {employee.last_name}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {employee.position_name || 'Poste non défini'}
                      </p>
                    </div>
                    <div className={`badge ${
                      employee.is_active ? 'badge-success' : 'badge-gray'
                    }`}>
                      {employee.is_active ? 'Actif' : 'Inactif'}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">
                Aucun employé trouvé
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Actions rapides */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Actions rapides</h3>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link 
              to="/employees/new" 
              className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors"
            >
              <div className="p-2 bg-primary-100 rounded-lg">
                <UserPlus className="h-5 w-5 text-primary-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Ajouter un employé</p>
                <p className="text-sm text-gray-500">Créer un nouveau profil</p>
              </div>
            </Link>

            <Link 
              to="/departments" 
              className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors"
            >
              <div className="p-2 bg-green-100 rounded-lg">
                <Building2 className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Gérer les départements</p>
                <p className="text-sm text-gray-500">Organiser la structure</p>
              </div>
            </Link>

            <Link 
              to="/positions" 
              className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors"
            >
              <div className="p-2 bg-purple-100 rounded-lg">
                <Briefcase className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Gérer les postes</p>
                <p className="text-sm text-gray-500">Définir les fonctions</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage