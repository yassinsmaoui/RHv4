import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { 
  Save, 
  ArrowLeft, 
  User, 
  Mail, 
  Phone, 
  Calendar,
  Building2,
  Briefcase,
  MapPin,
  CreditCard
} from 'lucide-react'
import { employeeService, departmentService, positionService } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import { toast } from 'react-hot-toast'

/**
 * Page de formulaire pour créer ou modifier un employé
 */
const EmployeeFormPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isEditing = Boolean(id)
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset
  } = useForm({
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      employee_id: '',
      hire_date: '',
      birth_date: '',
      address: '',
      department: '',
      position: '',
      salary: '',
      is_active: true
    }
  })

  // Récupération des données de l'employé à modifier
  const { data: employee, isLoading: loadingEmployee } = useQuery({
    queryKey: ['employee', id],
    queryFn: () => employeeService.getById(id),
    enabled: isEditing,
    onSuccess: (data) => {
      // Remplir le formulaire avec les données existantes
      reset({
        first_name: data.first_name || '',
        last_name: data.last_name || '',
        email: data.email || '',
        phone: data.phone || '',
        employee_id: data.employee_id || '',
        hire_date: data.hire_date || '',
        birth_date: data.birth_date || '',
        address: data.address || '',
        department: data.department || '',
        position: data.position || '',
        salary: data.salary || '',
        is_active: data.is_active !== undefined ? data.is_active : true
      })
    }
  })

  // Récupération des départements et postes
  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll()
  })

  const { data: positions } = useQuery({
    queryKey: ['positions'],
    queryFn: () => positionService.getAll()
  })

  // Validation des types pour éviter les erreurs
  const departmentsArray = Array.isArray(departments) ? departments : []
  const positionsArray = Array.isArray(positions) ? positions : []

  // Mutations
  const createEmployeeMutation = useMutation({
    mutationFn: employeeService.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['employees'])
      toast.success('Employé créé avec succès')
      navigate('/employees')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la création')
    }
  })

  const updateEmployeeMutation = useMutation({
    mutationFn: ({ id, data }) => employeeService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['employees'])
      queryClient.invalidateQueries(['employee', id])
      toast.success('Employé mis à jour avec succès')
      navigate('/employees')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour')
    }
  })

  // Génération automatique de l'ID employé
  const generateEmployeeId = () => {
    const timestamp = Date.now().toString().slice(-6)
    const random = Math.floor(Math.random() * 100).toString().padStart(2, '0')
    return `EMP${timestamp}${random}`
  }

  // Gestion de la soumission du formulaire
  const onSubmit = (data) => {
    // Validation des dates
    if (data.birth_date && data.hire_date) {
      const birthDate = new Date(data.birth_date)
      const hireDate = new Date(data.hire_date)
      const age = (hireDate - birthDate) / (365.25 * 24 * 60 * 60 * 1000)
      
      if (age < 16) {
        toast.error('L\'employé doit avoir au moins 16 ans à la date d\'embauche')
        return
      }
    }

    // Préparation des données
    const submitData = {
      ...data,
      department: data.department || null,
      position: data.position || null,
      salary: data.salary ? parseFloat(data.salary) : null,
      phone: data.phone || null,
      birth_date: data.birth_date || null,
      address: data.address || null
    }

    // Génération de l'ID employé si nouveau
    if (!isEditing && !submitData.employee_id) {
      submitData.employee_id = generateEmployeeId()
    }

    if (isEditing) {
      updateEmployeeMutation.mutate({ id, data: submitData })
    } else {
      createEmployeeMutation.mutate(submitData)
    }
  }

  const isLoading = createEmployeeMutation.isLoading || updateEmployeeMutation.isLoading

  if (isEditing && loadingEmployee) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Chargement de l'employé..." />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* En-tête */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/employees')}
          className="btn btn-outline btn-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditing ? 'Modifier l\'employé' : 'Nouvel employé'}
          </h1>
          <p className="text-gray-600">
            {isEditing 
              ? 'Modifiez les informations de l\'employé'
              : 'Ajoutez un nouvel employé à votre organisation'
            }
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Informations personnelles */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center space-x-2">
              <User className="h-5 w-5 text-gray-600" />
              <h3 className="card-title">Informations personnelles</h3>
            </div>
          </div>
          <div className="card-content">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Prénom */}
              <div>
                <label className="form-label">Prénom *</label>
                <input
                  type="text"
                  className={`form-input ${errors.first_name ? 'border-red-300' : ''}`}
                  placeholder="Prénom"
                  {...register('first_name', {
                    required: 'Le prénom est requis',
                    minLength: {
                      value: 2,
                      message: 'Le prénom doit contenir au moins 2 caractères'
                    }
                  })}
                />
                {errors.first_name && (
                  <p className="form-error mt-1">{errors.first_name.message}</p>
                )}
              </div>

              {/* Nom */}
              <div>
                <label className="form-label">Nom *</label>
                <input
                  type="text"
                  className={`form-input ${errors.last_name ? 'border-red-300' : ''}`}
                  placeholder="Nom de famille"
                  {...register('last_name', {
                    required: 'Le nom est requis',
                    minLength: {
                      value: 2,
                      message: 'Le nom doit contenir au moins 2 caractères'
                    }
                  })}
                />
                {errors.last_name && (
                  <p className="form-error mt-1">{errors.last_name.message}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="form-label">Email *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="email"
                    className={`form-input pl-10 ${errors.email ? 'border-red-300' : ''}`}
                    placeholder="email@exemple.com"
                    {...register('email', {
                      required: 'L\'email est requis',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Format d\'email invalide'
                      }
                    })}
                  />
                </div>
                {errors.email && (
                  <p className="form-error mt-1">{errors.email.message}</p>
                )}
              </div>

              {/* Téléphone */}
              <div>
                <label className="form-label">Téléphone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="tel"
                    className="form-input pl-10"
                    placeholder="+33 1 23 45 67 89"
                    {...register('phone')}
                  />
                </div>
              </div>

              {/* Date de naissance */}
              <div>
                <label className="form-label">Date de naissance</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="date"
                    className="form-input pl-10"
                    {...register('birth_date')}
                  />
                </div>
              </div>

              {/* Adresse */}
              <div className="md:col-span-2">
                <label className="form-label">Adresse</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <textarea
                    className="form-input pl-10"
                    rows={2}
                    placeholder="Adresse complète"
                    {...register('address')}
                  />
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
              {/* ID Employé */}
              <div>
                <label className="form-label">ID Employé</label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    className="form-input pl-10"
                    placeholder="Généré automatiquement"
                    {...register('employee_id')}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Laissez vide pour génération automatique
                </p>
              </div>

              {/* Date d'embauche */}
              <div>
                <label className="form-label">Date d'embauche *</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="date"
                    className={`form-input pl-10 ${errors.hire_date ? 'border-red-300' : ''}`}
                    {...register('hire_date', {
                      required: 'La date d\'embauche est requise'
                    })}
                  />
                </div>
                {errors.hire_date && (
                  <p className="form-error mt-1">{errors.hire_date.message}</p>
                )}
              </div>

              {/* Département */}
              <div>
                <label className="form-label">Département</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <select
                    className="form-input pl-10"
                    {...register('department')}
                  >
                    <option value="">Sélectionner un département</option>
                    {departmentsArray.map(dept => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Poste */}
              <div>
                <label className="form-label">Poste</label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <select
                    className="form-input pl-10"
                    {...register('position')}
                  >
                    <option value="">Sélectionner un poste</option>
                    {positionsArray.map(pos => (
                      <option key={pos.id} value={pos.id}>
                        {pos.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Salaire */}
              <div>
                <label className="form-label">Salaire annuel (€)</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="50000"
                  min="0"
                  step="1000"
                  {...register('salary')}
                />
              </div>

              {/* Statut */}
              <div>
                <label className="form-label">Statut</label>
                <div className="flex items-center space-x-3">
                  <label className="flex items-center space-x-2">
                    <input
                      type="radio"
                      value={true}
                      className="form-radio"
                      {...register('is_active')}
                    />
                    <span className="text-sm text-gray-700">Actif</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input
                      type="radio"
                      value={false}
                      className="form-radio"
                      {...register('is_active')}
                    />
                    <span className="text-sm text-gray-700">Inactif</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Boutons d'action */}
        <div className="flex items-center justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/employees')}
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
              <>
                <Save className="h-4 w-4" />
                {isEditing ? 'Mettre à jour' : 'Créer l\'employé'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default EmployeeFormPage