import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye,
  UserCheck,
  UserX,
  Download,
  RefreshCw
} from 'lucide-react'
import { employeeService, departmentService, positionService } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import { toast } from 'react-hot-toast'

/**
 * Page de gestion des employés
 * Affiche la liste des employés avec possibilité de filtrer, rechercher et effectuer des actions
 */
const EmployeesPage = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState('')
  const [selectedPosition, setSelectedPosition] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showFilters, setShowFilters] = useState(false)
  
  const queryClient = useQueryClient()

  // Récupération des données
  const { data: employees, isLoading: loadingEmployees, refetch } = useQuery({
    queryKey: ['employees'],
    queryFn: () => employeeService.getAll()
  })

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll()
  })

  const { data: positions } = useQuery({
    queryKey: ['positions'],
    queryFn: () => positionService.getAll()
  })

  // Mutation pour supprimer un employé
  const deleteEmployeeMutation = useMutation({
    mutationFn: employeeService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(['employees'])
      toast.success('Employé supprimé avec succès')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression')
    }
  })

  // Mutation pour changer le statut d'un employé
  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, is_active }) => 
      employeeService.update(id, { is_active }),
    onSuccess: () => {
      queryClient.invalidateQueries(['employees'])
      toast.success('Statut mis à jour avec succès')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour')
    }
  })

  // S'assurer que les données sont des tableaux
  const employeesArray = Array.isArray(employees) ? employees : []
  const departmentsArray = Array.isArray(departments) ? departments : []
  const positionsArray = Array.isArray(positions) ? positions : []

  // Filtrage des employés
  const filteredEmployees = employeesArray.filter(employee => {
    const matchesSearch = 
      employee.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.employee_id?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesDepartment = !selectedDepartment || employee.department?.toString() === selectedDepartment
    const matchesPosition = !selectedPosition || employee.position?.toString() === selectedPosition
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && employee.is_active) ||
      (statusFilter === 'inactive' && !employee.is_active)
    
    return matchesSearch && matchesDepartment && matchesPosition && matchesStatus
  }) || []

  // Gestion de la suppression
  const handleDelete = async (employee) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer ${employee.first_name} ${employee.last_name} ?`)) {
      deleteEmployeeMutation.mutate(employee.id)
    }
  }

  // Gestion du changement de statut
  const handleToggleStatus = (employee) => {
    toggleStatusMutation.mutate({
      id: employee.id,
      is_active: !employee.is_active
    })
  }

  // Réinitialisation des filtres
  const resetFilters = () => {
    setSearchTerm('')
    setSelectedDepartment('')
    setSelectedPosition('')
    setStatusFilter('all')
  }

  if (loadingEmployees) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Chargement des employés..." />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Employés</h1>
          <p className="text-gray-600">
            Gérez les employés de votre organisation ({filteredEmployees.length} employé{filteredEmployees.length !== 1 ? 's' : ''})
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => refetch()}
            className="btn btn-outline btn-sm"
            disabled={loadingEmployees}
          >
            <RefreshCw className={`h-4 w-4 ${loadingEmployees ? 'animate-spin' : ''}`} />
            Actualiser
          </button>
          <Link to="/employees/new" className="btn btn-primary">
            <Plus className="h-4 w-4" />
            Ajouter un employé
          </Link>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="card">
        <div className="card-content">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Recherche */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher par nom, email ou ID employé..."
                  className="form-input pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            
            {/* Bouton filtres */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`btn btn-outline ${showFilters ? 'btn-primary' : ''}`}
            >
              <Filter className="h-4 w-4" />
              Filtres
            </button>
          </div>

          {/* Filtres avancés */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Filtre département */}
                <div>
                  <label className="form-label text-sm">Département</label>
                  <select
                    className="form-input"
                    value={selectedDepartment}
                    onChange={(e) => setSelectedDepartment(e.target.value)}
                  >
                    <option value="">Tous les départements</option>
                    {departmentsArray.map(dept => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Filtre poste */}
                <div>
                  <label className="form-label text-sm">Poste</label>
                  <select
                    className="form-input"
                    value={selectedPosition}
                    onChange={(e) => setSelectedPosition(e.target.value)}
                  >
                    <option value="">Tous les postes</option>
                    {positionsArray.map(pos => (
                      <option key={pos.id} value={pos.id}>
                        {pos.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Filtre statut */}
                <div>
                  <label className="form-label text-sm">Statut</label>
                  <select
                    className="form-input"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">Tous les statuts</option>
                    <option value="active">Actifs</option>
                    <option value="inactive">Inactifs</option>
                  </select>
                </div>

                {/* Bouton reset */}
                <div className="flex items-end">
                  <button
                    onClick={resetFilters}
                    className="btn btn-outline w-full"
                  >
                    Réinitialiser
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Liste des employés */}
      <div className="card">
        <div className="card-content p-0">
          {filteredEmployees.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Employé</th>
                    <th>ID</th>
                    <th>Département</th>
                    <th>Poste</th>
                    <th>Email</th>
                    <th>Téléphone</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((employee) => (
                    <tr key={employee.id}>
                      <td>
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium text-primary-600">
                              {employee.first_name?.[0]}{employee.last_name?.[0]}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {employee.first_name} {employee.last_name}
                            </p>
                            <p className="text-sm text-gray-500">
                              Embauché le {new Date(employee.hire_date).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="font-mono text-sm">
                          {employee.employee_id}
                        </span>
                      </td>
                      <td>
                        <span className="text-sm">
                          {employee.department_name || 'Non assigné'}
                        </span>
                      </td>
                      <td>
                        <span className="text-sm">
                          {employee.position_name || 'Non assigné'}
                        </span>
                      </td>
                      <td>
                        <span className="text-sm text-gray-600">
                          {employee.email}
                        </span>
                      </td>
                      <td>
                        <span className="text-sm text-gray-600">
                          {employee.phone || 'Non renseigné'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${
                          employee.is_active ? 'badge-success' : 'badge-gray'
                        }`}>
                          {employee.is_active ? 'Actif' : 'Inactif'}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center space-x-2">
                          <Link
                            to={`/employees/${employee.id}`}
                            className="btn btn-sm btn-outline"
                            title="Voir les détails"
                          >
                            <Eye className="h-3 w-3" />
                          </Link>
                          <Link
                            to={`/employees/${employee.id}/edit`}
                            className="btn btn-sm btn-outline"
                            title="Modifier"
                          >
                            <Edit className="h-3 w-3" />
                          </Link>
                          <button
                            onClick={() => handleToggleStatus(employee)}
                            className={`btn btn-sm ${
                              employee.is_active ? 'btn-warning' : 'btn-success'
                            }`}
                            title={employee.is_active ? 'Désactiver' : 'Activer'}
                            disabled={toggleStatusMutation.isLoading}
                          >
                            {employee.is_active ? (
                              <UserX className="h-3 w-3" />
                            ) : (
                              <UserCheck className="h-3 w-3" />
                            )}
                          </button>
                          <button
                            onClick={() => handleDelete(employee)}
                            className="btn btn-sm btn-danger"
                            title="Supprimer"
                            disabled={deleteEmployeeMutation.isLoading}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Search className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Aucun employé trouvé
              </h3>
              <p className="text-gray-500 mb-6">
                {searchTerm || selectedDepartment || selectedPosition || statusFilter !== 'all'
                  ? 'Aucun employé ne correspond à vos critères de recherche.'
                  : 'Commencez par ajouter votre premier employé.'}
              </p>
              {(!searchTerm && !selectedDepartment && !selectedPosition && statusFilter === 'all') && (
                <Link to="/employees/new" className="btn btn-primary">
                  <Plus className="h-4 w-4" />
                  Ajouter un employé
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default EmployeesPage