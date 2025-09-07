from django.contrib import admin
from .models import Employee, Department, Position


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    """Configuration de l'interface d'administration pour les départements"""
    list_display = ['name', 'manager', 'employee_count', 'created_at']
    list_filter = ['created_at', 'updated_at']
    search_fields = ['name', 'description']
    ordering = ['name']
    readonly_fields = ['created_at', 'updated_at', 'employee_count']
    
    fieldsets = (
        ('Informations générales', {
            'fields': ('name', 'description', 'manager')
        }),
        ('Métadonnées', {
            'fields': ('employee_count', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(Position)
class PositionAdmin(admin.ModelAdmin):
    """Configuration de l'interface d'administration pour les postes"""
    list_display = ['title', 'department', 'salary_min', 'salary_max', 'employee_count', 'created_at']
    list_filter = ['department', 'created_at', 'updated_at']
    search_fields = ['title', 'description', 'department__name']
    ordering = ['department__name', 'title']
    readonly_fields = ['created_at', 'updated_at', 'employee_count']
    
    fieldsets = (
        ('Informations générales', {
            'fields': ('title', 'description', 'department')
        }),
        ('Rémunération', {
            'fields': ('salary_min', 'salary_max')
        }),
        ('Métadonnées', {
            'fields': ('employee_count', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    """Configuration de l'interface d'administration pour les employés"""
    list_display = ['employee_id', 'full_name', 'email', 'department', 'position', 
                   'status', 'hire_date', 'salary']
    list_filter = ['status', 'contract_type', 'department', 'position', 
                  'hire_date', 'created_at']
    search_fields = ['employee_id', 'first_name', 'last_name', 'email', 
                    'department__name', 'position__title']
    ordering = ['last_name', 'first_name']
    readonly_fields = ['created_at', 'updated_at', 'full_name', 'years_of_service']
    
    # Filtres personnalisés
    date_hierarchy = 'hire_date'
    
    fieldsets = (
        ('Informations personnelles', {
            'fields': ('employee_id', 'first_name', 'last_name', 'full_name',
                      'email', 'phone', 'date_of_birth', 'address')
        }),
        ('Informations professionnelles', {
            'fields': ('department', 'position', 'hire_date', 'salary',
                      'status', 'contract_type', 'manager')
        }),
        ('Compte utilisateur', {
            'fields': ('user',),
            'classes': ('collapse',)
        }),
        ('Métadonnées', {
            'fields': ('years_of_service', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    # Actions personnalisées
    actions = ['mark_as_active', 'mark_as_inactive', 'mark_as_on_leave']
    
    def mark_as_active(self, request, queryset):
        """Marque les employés sélectionnés comme actifs"""
        updated = queryset.update(status='active')
        self.message_user(request, f'{updated} employé(s) marqué(s) comme actif(s).')
    mark_as_active.short_description = "Marquer comme actif"
    
    def mark_as_inactive(self, request, queryset):
        """Marque les employés sélectionnés comme inactifs"""
        updated = queryset.update(status='inactive')
        self.message_user(request, f'{updated} employé(s) marqué(s) comme inactif(s).')
    mark_as_inactive.short_description = "Marquer comme inactif"
    
    def mark_as_on_leave(self, request, queryset):
        """Marque les employés sélectionnés comme en congé"""
        updated = queryset.update(status='on_leave')
        self.message_user(request, f'{updated} employé(s) marqué(s) comme en congé.')
    mark_as_on_leave.short_description = "Marquer comme en congé"
    
    # Personnalisation de l'affichage
    def get_queryset(self, request):
        """Optimise les requêtes avec select_related"""
        return super().get_queryset(request).select_related(
            'department', 'position', 'manager', 'user'
        )
    
    # Filtres personnalisés pour l'interface d'administration
    def get_list_filter(self, request):
        """Personnalise les filtres selon les permissions"""
        filters = list(self.list_filter)
        if request.user.is_superuser:
            filters.append('user__is_active')
        return filters