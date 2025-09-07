import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Building2,
  Users,
  RefreshCw,
  X
} from 'lucide-react'
import { departmentService, employeeService } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import { toast } from 'react-hot-toast'

/**
 * Page de gestion des départements
 * Permet de créer, modifier, supprimer et visualiser les départements
 */
const DepartmentsPage = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingDepartment, setEditingDepartment] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    manager: ''
  })
  
  const queryClient = useQueryClient()

  // Récupération des données
  const { data: departments, isLoading: loadingDepartments, refetch } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll()
  })

  const { data: employees } = useQuery({
    queryKey: ['employees'],
    queryFn: () => employeeService.getAll()
  })

  // Validation des types pour éviter les erreurs
  const departmentsArray = Array.isArray(departments) ? departments : []
  const employeesArray = Array.isArray(employees) ? employees : []

  // Mutations
  const createDepartmentMutation = useMutation({
    mutationFn: departmentService.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['departments'])
      toast.success('Département créé avec succès')
      handleCloseModal()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la création')
    }
  })

  const updateDepartmentMutation = useMutation({
    mutationFn: ({ id, data }) => departmentService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['departments'])
      toast.success('Département mis à jour avec succès')
      handleCloseModal()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour')
    }
  })

  const deleteDepartmentMutation = useMutation({
    mutationFn: departmentService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(['departments'])
      toast.success('Département supprimé avec succès')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression')
    }
  })

  // Filtrage des départements
  const filteredDepartments = departmentsArray.filter(department => 
    department.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    department.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Calcul du nombre d'employés par département
  const getDepartmentEmployeeCount = (departmentId) => {
    return employeesArray.filter(emp => emp.department === departmentId).length
  }

  // Gestion du modal
  const handleOpenModal = (department = null) => {
    if (department) {
      setEditingDepartment(department)
      setFormData({
        name: department.name || '',
        description: department.description || '',
        manager: department.manager || ''
      })
    } else {
      setEditingDepartment(null)
      setFormData({
        name: '',
        description: '',
        manager: ''
      })
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingDepartment(null)
    setFormData({
      name: '',
      description: '',
      manager: ''
    })
  }

  // Gestion du formulaire
  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      toast.error('Le nom du département est requis')
      return
    }

    const submitData = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      manager: formData.manager || null
    }

    if (editingDepartment) {
      updateDepartmentMutation.mutate({
        id: editingDepartment.id,
        data: submitData
      })
    } else {
      createDepartmentMutation.mutate(submitData)
    }
  }

  // Gestion de la suppression
  const handleDelete = async (department) => {
    const employeeCount = getDepartmentEmployeeCount(department.id)
    
    if (employeeCount > 0) {
      toast.error(`Impossible de supprimer ce département car il contient ${employeeCount} employé(s)`)
      return
    }

    if (window.confirm(`Êtes-vous sûr de vouloir supprimer le département "${department.name}" ?`)) {
      deleteDepartmentMutation.mutate(department.id)
    }
  }

  const isLoading = createDepartmentMutation.isLoading || updateDepartmentMutation.isLoading

  if (loadingDepartments) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Chargement des départements..." />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Départements</h1>
          <p className="text-gray-600">
            Gérez les départements de votre organisation ({filteredDepartments.length} département{filteredDepartments.length !== 1 ? 's' : ''})
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => refetch()}
            className="btn btn-outline btn-sm"
            disabled={loadingDepartments}
          >
            <RefreshCw className={`h-4 w-4 ${loadingDepartments ? 'animate-spin' : ''}`} />
            Actualiser
          </button>
          <button 
            onClick={() => handleOpenModal()}
            className="btn btn-primary"
          >
            <Plus className="h-4 w-4" />
            Ajouter un département
          </button>
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="card">
        <div className="card-content">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un département..."
              className="form-input pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Liste des départements */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDepartments.length > 0 ? (
          filteredDepartments.map((department) => {
            const employeeCount = getDepartmentEmployeeCount(department.id)
            const manager = employeesArray.find(emp => emp.id === department.manager)
            
            return (
              <div key={department.id} className="card hover:shadow-lg transition-shadow">
                <div className="card-content">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-primary-100 rounded-lg">
                        <Building2 className="h-5 w-5 text-primary-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {department.name}
                        </h3>
                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                          <Users className="h-3 w-3" />
                          <span>{employeeCount} employé{employeeCount !== 1 ? 's' : ''}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleOpenModal(department)}
                        className="btn btn-sm btn-outline"
                        title="Modifier"
                      >
                        <Edit className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => handleDelete(department)}
                        className="btn btn-sm btn-danger"
                        title="Supprimer"
                        disabled={deleteDepartmentMutation.isLoading || employeeCount > 0}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  
                  {department.description && (
                    <p className="text-sm text-gray-600 mb-3">
                      {department.description}
                    </p>
                  )}
                  
                  {manager && (
                    <div className="flex items-center space-x-2 text-sm">
                      <span className="text-gray-500">Manager:</span>
                      <span className="font-medium text-gray-900">
                        {manager.first_name} {manager.last_name}
                      </span>
                    </div>
                  )}
                  
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="text-xs text-gray-500">
                      Créé le {new Date(department.created_at).toLocaleDateString('fr-FR')}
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
                <Building2 className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Aucun département trouvé
              </h3>
              <p className="text-gray-500 mb-6">
                {searchTerm
                  ? 'Aucun département ne correspond à votre recherche.'
                  : 'Commencez par créer votre premier département.'}
              </p>
              {!searchTerm && (
                <button 
                  onClick={() => handleOpenModal()}
                  className="btn btn-primary"
                >
                  <Plus className="h-4 w-4" />
                  Créer un département
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal de création/édition */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingDepartment ? 'Modifier le département' : 'Nouveau département'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Nom */}
              <div>
                <label className="form-label">Nom du département *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ex: Ressources Humaines"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              
              {/* Description */}
              <div>
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  rows={3}
                  placeholder="Description du département..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              
              {/* Manager */}
              <div>
                <label className="form-label">Manager</label>
                <select
                  className="form-input"
                  value={formData.manager}
                  onChange={(e) => setFormData({ ...formData, manager: e.target.value })}
                >
                  <option value="">Sélectionner un manager</option>
                  {employeesArray.filter(emp => emp.is_active).map(employee => (
                    <option key={employee.id} value={employee.id}>
                      {employee.first_name} {employee.last_name}
                    </option>
                  ))}
                </select>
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
                    editingDepartment ? 'Mettre à jour' : 'Créer'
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

export default DepartmentsPage