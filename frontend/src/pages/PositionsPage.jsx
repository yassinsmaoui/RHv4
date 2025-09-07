import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Briefcase,
  Users,
  RefreshCw,
  X,
  DollarSign
} from 'lucide-react'
import { positionService, employeeService, departmentService } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import { toast } from 'react-hot-toast'

/**
 * Page de gestion des postes
 * Permet de créer, modifier, supprimer et visualiser les postes
 */
const PositionsPage = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingPosition, setEditingPosition] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    department: '',
    salary_min: '',
    salary_max: '',
    requirements: ''
  })
  
  const queryClient = useQueryClient()

  // Récupération des données
  const { data: positions, isLoading: loadingPositions, refetch } = useQuery({
    queryKey: ['positions'],
    queryFn: () => positionService.getAll()
  })

  const { data: employees } = useQuery({
    queryKey: ['employees'],
    queryFn: () => employeeService.getAll()
  })

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll()
  })

  // Validation des types pour éviter les erreurs
  const positionsArray = Array.isArray(positions) ? positions : []
  const employeesArray = Array.isArray(employees) ? employees : []
  const departmentsArray = Array.isArray(departments) ? departments : []

  // Mutations
  const createPositionMutation = useMutation({
    mutationFn: positionService.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['positions'])
      toast.success('Poste créé avec succès')
      handleCloseModal()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la création')
    }
  })

  const updatePositionMutation = useMutation({
    mutationFn: ({ id, data }) => positionService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['positions'])
      toast.success('Poste mis à jour avec succès')
      handleCloseModal()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour')
    }
  })

  const deletePositionMutation = useMutation({
    mutationFn: positionService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(['positions'])
      toast.success('Poste supprimé avec succès')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression')
    }
  })

  // Filtrage des postes
  const filteredPositions = positionsArray.filter(position => {
    const matchesSearch = 
      position.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      position.description?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesDepartment = !selectedDepartment || position.department?.toString() === selectedDepartment
    
    return matchesSearch && matchesDepartment
  })

  // Calcul du nombre d'employés par poste
  const getPositionEmployeeCount = (positionId) => {
    return employeesArray.filter(emp => emp.position === positionId).length
  }

  // Obtenir le nom du département
  const getDepartmentName = (departmentId) => {
    return departmentsArray.find(dept => dept.id === departmentId)?.name || 'Non assigné'
  }

  // Gestion du modal
  const handleOpenModal = (position = null) => {
    if (position) {
      setEditingPosition(position)
      setFormData({
        title: position.title || '',
        description: position.description || '',
        department: position.department || '',
        salary_min: position.salary_min || '',
        salary_max: position.salary_max || '',
        requirements: position.requirements || ''
      })
    } else {
      setEditingPosition(null)
      setFormData({
        title: '',
        description: '',
        department: '',
        salary_min: '',
        salary_max: '',
        requirements: ''
      })
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingPosition(null)
    setFormData({
      title: '',
      description: '',
      department: '',
      salary_min: '',
      salary_max: '',
      requirements: ''
    })
  }

  // Gestion du formulaire
  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!formData.title.trim()) {
      toast.error('Le titre du poste est requis')
      return
    }

    // Validation des salaires
    if (formData.salary_min && formData.salary_max) {
      const minSalary = parseFloat(formData.salary_min)
      const maxSalary = parseFloat(formData.salary_max)
      
      if (minSalary > maxSalary) {
        toast.error('Le salaire minimum ne peut pas être supérieur au salaire maximum')
        return
      }
    }

    const submitData = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      department: formData.department || null,
      salary_min: formData.salary_min ? parseFloat(formData.salary_min) : null,
      salary_max: formData.salary_max ? parseFloat(formData.salary_max) : null,
      requirements: formData.requirements.trim()
    }

    if (editingPosition) {
      updatePositionMutation.mutate({
        id: editingPosition.id,
        data: submitData
      })
    } else {
      createPositionMutation.mutate(submitData)
    }
  }

  // Gestion de la suppression
  const handleDelete = async (position) => {
    const employeeCount = getPositionEmployeeCount(position.id)
    
    if (employeeCount > 0) {
      toast.error(`Impossible de supprimer ce poste car il est assigné à ${employeeCount} employé(s)`)
      return
    }

    if (window.confirm(`Êtes-vous sûr de vouloir supprimer le poste "${position.title}" ?`)) {
      deletePositionMutation.mutate(position.id)
    }
  }

  // Formatage du salaire
  const formatSalary = (min, max) => {
    if (!min && !max) return 'Non spécifié'
    if (min && max) return `${min.toLocaleString()} - ${max.toLocaleString()} €`
    if (min) return `À partir de ${min.toLocaleString()} €`
    if (max) return `Jusqu'à ${max.toLocaleString()} €`
  }

  const isLoading = createPositionMutation.isLoading || updatePositionMutation.isLoading

  if (loadingPositions) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Chargement des postes..." />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Postes</h1>
          <p className="text-gray-600">
            Gérez les postes de votre organisation ({filteredPositions.length} poste{filteredPositions.length !== 1 ? 's' : ''})
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => refetch()}
            className="btn btn-outline btn-sm"
            disabled={loadingPositions}
          >
            <RefreshCw className={`h-4 w-4 ${loadingPositions ? 'animate-spin' : ''}`} />
            Actualiser
          </button>
          <button 
            onClick={() => handleOpenModal()}
            className="btn btn-primary"
          >
            <Plus className="h-4 w-4" />
            Ajouter un poste
          </button>
        </div>
      </div>

      {/* Filtres */}
      <div className="card">
        <div className="card-content">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Recherche */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un poste..."
                className="form-input pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            {/* Filtre département */}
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
        </div>
      </div>

      {/* Liste des postes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredPositions.length > 0 ? (
          filteredPositions.map((position) => {
            const employeeCount = getPositionEmployeeCount(position.id)
            
            return (
              <div key={position.id} className="card hover:shadow-lg transition-shadow">
                <div className="card-content">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <Briefcase className="h-5 w-5 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">
                          {position.title}
                        </h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Users className="h-3 w-3" />
                            <span>{employeeCount} employé{employeeCount !== 1 ? 's' : ''}</span>
                          </div>
                          <span>{getDepartmentName(position.department)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleOpenModal(position)}
                        className="btn btn-sm btn-outline"
                        title="Modifier"
                      >
                        <Edit className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => handleDelete(position)}
                        className="btn btn-sm btn-danger"
                        title="Supprimer"
                        disabled={deletePositionMutation.isLoading || employeeCount > 0}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  
                  {position.description && (
                    <p className="text-sm text-gray-600 mb-3">
                      {position.description}
                    </p>
                  )}
                  
                  {/* Salaire */}
                  {(position.salary_min || position.salary_max) && (
                    <div className="flex items-center space-x-2 text-sm mb-3">
                      <DollarSign className="h-3 w-3 text-green-600" />
                      <span className="font-medium text-green-600">
                        {formatSalary(position.salary_min, position.salary_max)}
                      </span>
                    </div>
                  )}
                  
                  {/* Exigences */}
                  {position.requirements && (
                    <div className="mb-3">
                      <h4 className="text-xs font-medium text-gray-700 mb-1">Exigences:</h4>
                      <p className="text-xs text-gray-600 line-clamp-2">
                        {position.requirements}
                      </p>
                    </div>
                  )}
                  
                  <div className="pt-3 border-t border-gray-200">
                    <div className="text-xs text-gray-500">
                      Créé le {new Date(position.created_at).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                </div>
              </div>
            )
          })
        ) : (
          <div className="col-span-full">
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Briefcase className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Aucun poste trouvé
              </h3>
              <p className="text-gray-500 mb-6">
                {searchTerm || selectedDepartment
                  ? 'Aucun poste ne correspond à vos critères de recherche.'
                  : 'Commencez par créer votre premier poste.'}
              </p>
              {!searchTerm && !selectedDepartment && (
                <button 
                  onClick={() => handleOpenModal()}
                  className="btn btn-primary"
                >
                  <Plus className="h-4 w-4" />
                  Créer un poste
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal de création/édition */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingPosition ? 'Modifier le poste' : 'Nouveau poste'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Titre */}
              <div>
                <label className="form-label">Titre du poste *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ex: Développeur Full Stack"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              
              {/* Département */}
              <div>
                <label className="form-label">Département</label>
                <select
                  className="form-input"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                >
                  <option value="">Sélectionner un département</option>
                  {departmentsArray.map(dept => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
              
              {/* Description */}
              <div>
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  rows={3}
                  placeholder="Description du poste..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              
              {/* Salaires */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Salaire minimum (€)</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="30000"
                    value={formData.salary_min}
                    onChange={(e) => setFormData({ ...formData, salary_min: e.target.value })}
                    min="0"
                    step="1000"
                  />
                </div>
                <div>
                  <label className="form-label">Salaire maximum (€)</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="50000"
                    value={formData.salary_max}
                    onChange={(e) => setFormData({ ...formData, salary_max: e.target.value })}
                    min="0"
                    step="1000"
                  />
                </div>
              </div>
              
              {/* Exigences */}
              <div>
                <label className="form-label">Exigences et qualifications</label>
                <textarea
                  className="form-input"
                  rows={4}
                  placeholder="Diplôme requis, expérience, compétences techniques..."
                  value={formData.requirements}
                  onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                />
              </div>
              
              {/* Boutons */}
              <div className="flex items-center justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="btn btn-outline"
                  disabled={isLoading}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <LoadingSpinner size="sm" color="white" />
                  ) : (
                    editingPosition ? 'Mettre à jour' : 'Créer'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default PositionsPage