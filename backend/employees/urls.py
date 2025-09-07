from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import EmployeeViewSet, DepartmentViewSet, PositionViewSet

# Création du routeur pour les ViewSets
router = DefaultRouter()
router.register(r'employees', EmployeeViewSet, basename='employee')
router.register(r'departments', DepartmentViewSet, basename='department')
router.register(r'positions', PositionViewSet, basename='position')

# URLs de l'application employees
urlpatterns = [
    # Inclusion des routes générées automatiquement par le routeur
    path('', include(router.urls)),
]

# Les URLs générées automatiquement incluent :
# GET /api/employees/ - Liste des employés
# POST /api/employees/ - Créer un employé
# GET /api/employees/{id}/ - Détails d'un employé
# PUT /api/employees/{id}/ - Modifier un employé (complet)
# PATCH /api/employees/{id}/ - Modifier un employé (partiel)
# DELETE /api/employees/{id}/ - Supprimer un employé
# GET /api/employees/statistics/ - Statistiques des employés
# GET /api/employees/{id}/subordinates/ - Employés sous la responsabilité
# POST /api/employees/{id}/change_status/ - Changer le statut
# GET /api/employees/search_advanced/ - Recherche avancée

# GET /api/departments/ - Liste des départements
# POST /api/departments/ - Créer un département
# GET /api/departments/{id}/ - Détails d'un département
# PUT /api/departments/{id}/ - Modifier un département
# PATCH /api/departments/{id}/ - Modifier un département (partiel)
# DELETE /api/departments/{id}/ - Supprimer un département
# GET /api/departments/{id}/employees/ - Employés du département
# GET /api/departments/{id}/positions/ - Postes du département

# GET /api/positions/ - Liste des postes
# POST /api/positions/ - Créer un poste
# GET /api/positions/{id}/ - Détails d'un poste
# PUT /api/positions/{id}/ - Modifier un poste
# PATCH /api/positions/{id}/ - Modifier un poste (partiel)
# DELETE /api/positions/{id}/ - Supprimer un poste
# GET /api/positions/{id}/employees/ - Employés occupant ce poste