import axios from 'axios'

// Configuration de base d'Axios
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

// Instance Axios configurée
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true, // Important pour les sessions Django
  headers: {
    'Content-Type': 'application/json',
  },
})

// Intercepteur pour les requêtes
api.interceptors.request.use(
  (config) => {
    // Ajouter le token CSRF si disponible
    const csrfToken = document.querySelector('[name=csrfmiddlewaretoken]')?.value
    if (csrfToken) {
      config.headers['X-CSRFToken'] = csrfToken
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Intercepteur pour les réponses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Gestion globale des erreurs
    if (error.response?.status === 401) {
      // Ne pas rediriger automatiquement, laisser React Router gérer
      console.warn('Erreur d\'authentification détectée')
    }
    return Promise.reject(error)
  }
)

// ===== SERVICES D'AUTHENTIFICATION =====

/**
 * Connexion utilisateur
 * @param {Object} credentials - Identifiants de connexion
 * @param {string} credentials.username - Nom d'utilisateur
 * @param {string} credentials.password - Mot de passe
 * @returns {Promise<Object>} Données utilisateur
 */
export const login = async (credentials) => {
  const response = await api.post('/api/auth/login/', credentials)
  return response.data
}

/**
 * Déconnexion utilisateur
 * @returns {Promise<Object>} Confirmation de déconnexion
 */
export const logout = async () => {
  const response = await api.post('/api/auth/logout/')
  return response.data
}

/**
 * Récupération des informations utilisateur connecté
 * @returns {Promise<Object>} Données utilisateur
 */
export const getCurrentUser = async () => {
  const response = await api.get('/api/auth/user/')
  return response.data
}

// ===== SERVICES EMPLOYÉS =====

/**
 * Récupération de la liste des employés
 * @param {Object} params - Paramètres de filtrage et pagination
 * @returns {Promise<Object>} Liste paginée des employés
 */
export const getEmployees = async (params = {}) => {
  const response = await api.get('/api/employees/', { params })
  return response.data
}

/**
 * Récupération des détails d'un employé
 * @param {number} id - ID de l'employé
 * @returns {Promise<Object>} Détails de l'employé
 */
export const getEmployee = async (id) => {
  const response = await api.get(`/api/employees/${id}/`)
  return response.data
}

/**
 * Création d'un nouvel employé
 * @param {Object} employeeData - Données de l'employé
 * @returns {Promise<Object>} Employé créé
 */
export const createEmployee = async (employeeData) => {
  const response = await api.post('/api/employees/', employeeData)
  return response.data
}

/**
 * Modification d'un employé
 * @param {number} id - ID de l'employé
 * @param {Object} employeeData - Nouvelles données de l'employé
 * @returns {Promise<Object>} Employé modifié
 */
export const updateEmployee = async (id, employeeData) => {
  const response = await api.put(`/api/employees/${id}/`, employeeData)
  return response.data
}

/**
 * Modification partielle d'un employé
 * @param {number} id - ID de l'employé
 * @param {Object} employeeData - Données partielles de l'employé
 * @returns {Promise<Object>} Employé modifié
 */
export const patchEmployee = async (id, employeeData) => {
  const response = await api.patch(`/api/employees/${id}/`, employeeData)
  return response.data
}

/**
 * Suppression d'un employé
 * @param {number} id - ID de l'employé
 * @returns {Promise<void>}
 */
export const deleteEmployee = async (id) => {
  await api.delete(`/api/employees/${id}/`)
}

/**
 * Changement du statut d'un employé
 * @param {number} id - ID de l'employé
 * @param {string} status - Nouveau statut
 * @returns {Promise<Object>} Employé modifié
 */
export const changeEmployeeStatus = async (id, status) => {
  const response = await api.post(`/api/employees/${id}/change_status/`, { status })
  return response.data
}

/**
 * Récupération des employés sous la responsabilité d'un manager
 * @param {number} managerId - ID du manager
 * @returns {Promise<Array>} Liste des employés
 */
export const getEmployeeSubordinates = async (managerId) => {
  const response = await api.get(`/api/employees/${managerId}/subordinates/`)
  return response.data
}

/**
 * Récupération des statistiques des employés
 * @returns {Promise<Object>} Statistiques
 */
export const getEmployeeStatistics = async () => {
  const response = await api.get('/api/employees/statistics/')
  return response.data
}

/**
 * Recherche avancée d'employés
 * @param {Object} searchParams - Paramètres de recherche
 * @returns {Promise<Object>} Résultats de recherche
 */
export const searchEmployees = async (searchParams) => {
  const response = await api.get('/api/employees/search_advanced/', { params: searchParams })
  return response.data
}

// ===== SERVICES DÉPARTEMENTS =====

/**
 * Récupération de la liste des départements
 * @param {Object} params - Paramètres de filtrage
 * @returns {Promise<Array>} Liste des départements
 */
export const getDepartments = async (params = {}) => {
  const response = await api.get('/api/departments/', { params })
  return response.data
}

/**
 * Récupération des détails d'un département
 * @param {number} id - ID du département
 * @returns {Promise<Object>} Détails du département
 */
export const getDepartment = async (id) => {
  const response = await api.get(`/api/departments/${id}/`)
  return response.data
}

/**
 * Création d'un nouveau département
 * @param {Object} departmentData - Données du département
 * @returns {Promise<Object>} Département créé
 */
export const createDepartment = async (departmentData) => {
  const response = await api.post('/api/departments/', departmentData)
  return response.data
}

/**
 * Modification d'un département
 * @param {number} id - ID du département
 * @param {Object} departmentData - Nouvelles données du département
 * @returns {Promise<Object>} Département modifié
 */
export const updateDepartment = async (id, departmentData) => {
  const response = await api.put(`/api/departments/${id}/`, departmentData)
  return response.data
}

/**
 * Suppression d'un département
 * @param {number} id - ID du département
 * @returns {Promise<void>}
 */
export const deleteDepartment = async (id) => {
  await api.delete(`/api/departments/${id}/`)
}

/**
 * Récupération des employés d'un département
 * @param {number} departmentId - ID du département
 * @returns {Promise<Array>} Liste des employés
 */
export const getDepartmentEmployees = async (departmentId) => {
  const response = await api.get(`/api/departments/${departmentId}/employees/`)
  return response.data
}

/**
 * Récupération des postes d'un département
 * @param {number} departmentId - ID du département
 * @returns {Promise<Array>} Liste des postes
 */
export const getDepartmentPositions = async (departmentId) => {
  const response = await api.get(`/api/departments/${departmentId}/positions/`)
  return response.data
}

// ===== SERVICES POSTES =====

/**
 * Récupération de la liste des postes
 * @param {Object} params - Paramètres de filtrage
 * @returns {Promise<Array>} Liste des postes
 */
export const getPositions = async (params = {}) => {
  const response = await api.get('/api/positions/', { params })
  return response.data
}

/**
 * Récupération des détails d'un poste
 * @param {number} id - ID du poste
 * @returns {Promise<Object>} Détails du poste
 */
export const getPosition = async (id) => {
  const response = await api.get(`/api/positions/${id}/`)
  return response.data
}

/**
 * Création d'un nouveau poste
 * @param {Object} positionData - Données du poste
 * @returns {Promise<Object>} Poste créé
 */
export const createPosition = async (positionData) => {
  const response = await api.post('/api/positions/', positionData)
  return response.data
}

/**
 * Modification d'un poste
 * @param {number} id - ID du poste
 * @param {Object} positionData - Nouvelles données du poste
 * @returns {Promise<Object>} Poste modifié
 */
export const updatePosition = async (id, positionData) => {
  const response = await api.put(`/api/positions/${id}/`, positionData)
  return response.data
}

/**
 * Suppression d'un poste
 * @param {number} id - ID du poste
 * @returns {Promise<void>}
 */
export const deletePosition = async (id) => {
  await api.delete(`/api/positions/${id}/`)
}

/**
 * Récupération des employés occupant un poste
 * @param {number} positionId - ID du poste
 * @returns {Promise<Array>} Liste des employés
 */
export const getPositionEmployees = async (positionId) => {
  const response = await api.get(`/api/positions/${positionId}/employees/`)
  return response.data
}

// Services groupés pour une utilisation plus pratique
export const employeeService = {
  getAll: getEmployees,
  getById: getEmployee,
  create: createEmployee,
  update: updateEmployee,
  patch: patchEmployee,
  delete: deleteEmployee,
  changeStatus: changeEmployeeStatus,
  getSubordinates: getEmployeeSubordinates,
  getStatistics: getEmployeeStatistics,
  search: searchEmployees
}

export const departmentService = {
  getAll: getDepartments,
  getById: getDepartment,
  create: createDepartment,
  update: updateDepartment,
  delete: deleteDepartment,
  getEmployees: getDepartmentEmployees,
  getPositions: getDepartmentPositions
}

export const positionService = {
  getAll: getPositions,
  getById: getPosition,
  create: createPosition,
  update: updatePosition,
  delete: deletePosition,
  getEmployees: getPositionEmployees
}

// Export de l'instance API pour utilisation directe si nécessaire
export default api