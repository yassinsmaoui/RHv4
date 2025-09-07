import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  User, 
  Mail, 
  Phone, 
  Calendar,
  Building2,
  Briefcase,
  MapPin,
  CreditCard,
  DollarSign,
  UserCheck,
  UserX,
  Clock
} from 'lucide-react'
import { employeeService, departmentService, positionService } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import { toast } from 'react-hot-toast'

/**
 * Page de détails d'un employé
 * Affiche toutes les informations d'un employé avec possibilité de modification
 */
const EmployeeDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // Récupération des données de l'employé
  const { data: employee, isLoading: loadingEmployee } = useQuery({
    queryKey: ['employee', id],
    queryFn: () => employeeService.getById(id)
  })

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll()
  })

  const { data: positions } = useQuery({
    queryKey: ['positions'],
    queryFn: () => positionService.getAll()
  })

  // Mutations
  const deleteEmployeeMutation = useMutation({
    mutationFn: employeeService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(['employees'])
      toast.success('Employé supprimé avec succès')
      navigate('/employees')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression')
    }
  })

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, is_active }) => 
      employeeService.update(id, { is_active }),
    onSuccess: () => {
      queryClient.invalidateQueries(['employee', id])
      queryClient.invalidateQueries(['employees'])
      toast.success('Statut mis à jour avec succès')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour')
    }
  })

  // Gestion de la suppression
  const handleDelete = () => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer ${employee.first_name} ${employee.last_name} ?`)) {
      deleteEmployeeMutation.mutate(id)
    }
  }

  // Gestion du changement de statut
  const handleToggleStatus = () => {
    toggleStatusMutation.mutate({
      id,
      is_active: !employee.is_active
    })
  }

  // Obtenir les noms des entités liées
  const getDepartmentName = () => {
    return departments?.find(dept => dept.id === employee?.department)?.name || 'Non assigné'
  }

  const getPositionName = () => {
    return positions?.find(pos => pos.id === employee?.position)?.title || 'Non assigné'
  }

  // Calcul de l'ancienneté
  const getYearsOfService = () => {
    if (!employee?.hire_date) return 'Non défini'
    
    const hireDate = new Date(employee.hire_date)
    const today = new Date()
    const years = Math.floor((today - hireDate) / (365.25 * 24 * 60 * 60 * 1000))
    const months = Math.floor(((today - hireDate) % (365.25 * 24 * 60 * 60 * 1000)) / (30.44 * 24 * 60 * 60 * 1000))
    
    if (years > 0) {
      return `${years} an${years > 1 ? 's' : ''} ${months > 0 ? `et ${months} mois` : ''}`
    } else {
      return `${months} mois`
    }
  }

  // Calcul de l'âge
  const getAge = () => {
    if (!employee?.birth_date) return 'Non défini'
    
    const birthDate = new Date(employee.birth_date)
    const today = new Date()
    const age = Math.floor((today - birthDate) / (365.25 * 24 * 60 * 60 * 1000))
    
    return `${age} ans`
  }

  if (loadingEmployee) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Chargement de l'employé..." />
      </div>
    )
  }

  if (!employee) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Employé introuvable</h2>
        <p className="text-gray-600 mb-6">L'employé demandé n'existe pas ou a été supprimé.</p>
        <Link to="/employees" className="btn btn-primary">
          <ArrowLeft className="h-4 w-4" />
          Retour à la liste
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/employees')}
            className="btn btn-outline btn-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </button>
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              <span className="text-xl font-bold text-primary-600">
                {employee.first_name?.[0]}{employee.last_name?.[0]}
              </span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {employee.first_name} {employee.last_name}
              </h1>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <span>{getPositionName()}</span>
                <span>•</span>
                <span>{getDepartmentName()}</span>
                <span>•</span>
                <span className={`badge ${
                  employee.is_active ? 'badge-success' : 'badge-gray'
                }`}>
                  {employee.is_active ? 'Actif' : 'Inactif'}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={handleToggleStatus}
            className={`btn btn-sm ${
              employee.is_active ? 'btn-warning' : 'btn-success'
            }`}
            disabled={toggleStatusMutation.isLoading}
          >
            {employee.is_active ? (
              <>
                <UserX className="h-4 w-4" />
                Désactiver
              </>
            ) : (
              <>
                <UserCheck className="h-4 w-4" />
                Activer
              </>
            )}
          </button>
          <Link
            to={`/employees/${id}/edit`}
            className="btn btn-outline btn-sm"
          >
            <Edit className="h-4 w-4" />
            Modifier
          </Link>
          <button
            onClick={handleDelete}
            className="btn btn-danger btn-sm"
            disabled={deleteEmployeeMutation.isLoading}
          >
            <Trash2 className="h-4 w-4" />
            Supprimer
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informations personnelles */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="card-header">
              <div className="flex items-center space-x-2">
                <User className="h-5 w-5 text-gray-600" />
                <h3 className="card-title">Informations personnelles</h3>
              </div>
            </div>
            <div className="card-content">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center space-x-3">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium text-gray-900">
                      {employee.email || 'Non renseigné'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Phone className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Téléphone</p>
                    <p className="font-medium text-gray-900">
                      {employee.phone || 'Non renseigné'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Date de naissance</p>
                    <p className="font-medium text-gray-900">
                      {employee.birth_date 
                        ? `${new Date(employee.birth_date).toLocaleDateString('fr-FR')} (${getAge()})`
                        : 'Non renseigné'
                      }
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <MapPin className="h-4 w-4 text-gray-400 mt-1" />
                  <div>
                    <p className="text-sm text-gray-500">Adresse</p>
                    <p className="font-medium text-gray-900">
                      {employee.address || 'Non renseigné'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Informations professionnelles */}
          <div className="card">
            <div className="card-header">
              <div className="flex items-center space-x-2">
                <Briefcase className="h-5 w-5 text-gray-600" />
                <h3 className="card-title">Informations professionnelles</h3>
              </div>
            </div>
            <div className="card-content">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center space-x-3">
                  <CreditCard className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">ID Employé</p>
                    <p className="font-medium text-gray-900 font-mono">
                      {employee.employee_id || 'Non défini'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Date d'embauche</p>
                    <p className="font-medium text-gray-900">
                      {employee.hire_date 
                        ? new Date(employee.hire_date).toLocaleDateString('fr-FR')
                        : 'Non défini'
                      }
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Building2 className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Département</p>
                    <p className="font-medium text-gray-900">
                      {getDepartmentName()}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Briefcase className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Poste</p>
                    <p className="font-medium text-gray-900">
                      {getPositionName()}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Ancienneté</p>
                    <p className="font-medium text-gray-900">
                      {getYearsOfService()}
                    </p>
                  </div>
                </div>
                
                {employee.salary && (
                  <div className="flex items-center space-x-3">
                    <DollarSign className="h-4 w-4 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Salaire annuel</p>
                      <p className="font-medium text-gray-900">
                        {employee.salary.toLocaleString()} €
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar avec statistiques */}
        <div className="space-y-6">
          {/* Statut et actions rapides */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Statut</h3>
            </div>
            <div className="card-content">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">État</span>
                  <span className={`badge ${
                    employee.is_active ? 'badge-success' : 'badge-gray'
                  }`}>
                    {employee.is_active ? 'Actif' : 'Inactif'}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Dernière modification</span>
                  <span className="text-sm text-gray-900">
                    {new Date(employee.updated_at).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Créé le</span>
                  <span className="text-sm text-gray-900">
                    {new Date(employee.created_at).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Actions rapides */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Actions rapides</h3>
            </div>
            <div className="card-content">
              <div className="space-y-3">
                <Link
                  to={`/employees/${id}/edit`}
                  className="btn btn-outline w-full"
                >
                  <Edit className="h-4 w-4" />
                  Modifier les informations
                </Link>
                
                <button
                  onClick={handleToggleStatus}
                  className={`btn w-full ${
                    employee.is_active ? 'btn-warning' : 'btn-success'
                  }`}
                  disabled={toggleStatusMutation.isLoading}
                >
                  {employee.is_active ? (
                    <>
                      <UserX className="h-4 w-4" />
                      Désactiver l'employé
                    </>
                  ) : (
                    <>
                      <UserCheck className="h-4 w-4" />
                      Activer l'employé
                    </>
                  )}
                </button>
                
                <button
                  onClick={handleDelete}
                  className="btn btn-danger w-full"
                  disabled={deleteEmployeeMutation.isLoading}
                >
                  <Trash2 className="h-4 w-4" />
                  Supprimer l'employé
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EmployeeDetailPage