from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q
from .models import Employee, Department, Position
from .serializers import (
    EmployeeListSerializer, EmployeeDetailSerializer, EmployeeCreateUpdateSerializer,
    DepartmentSerializer, PositionSerializer
)


class DepartmentViewSet(viewsets.ModelViewSet):
    """ViewSet pour la gestion des départements"""
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description']
    ordering_fields = ['name', 'created_at']
    ordering = ['name']
    
    @action(detail=True, methods=['get'])
    def employees(self, request, pk=None):
        """Retourne tous les employés d'un département"""
        department = self.get_object()
        employees = department.employees.all()
        serializer = EmployeeListSerializer(employees, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def positions(self, request, pk=None):
        """Retourne tous les postes d'un département"""
        department = self.get_object()
        positions = department.positions.all()
        serializer = PositionSerializer(positions, many=True)
        return Response(serializer.data)


class PositionViewSet(viewsets.ModelViewSet):
    """ViewSet pour la gestion des postes"""
    queryset = Position.objects.select_related('department').all()
    serializer_class = PositionSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['department']
    search_fields = ['title', 'description', 'department__name']
    ordering_fields = ['title', 'department__name', 'created_at']
    ordering = ['department__name', 'title']
    
    @action(detail=True, methods=['get'])
    def employees(self, request, pk=None):
        """Retourne tous les employés occupant ce poste"""
        position = self.get_object()
        employees = position.employees.all()
        serializer = EmployeeListSerializer(employees, many=True)
        return Response(serializer.data)


class EmployeeViewSet(viewsets.ModelViewSet):
    """ViewSet pour la gestion des employés"""
    queryset = Employee.objects.select_related('department', 'position', 'manager').all()
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['department', 'position', 'status', 'contract_type', 'manager']
    search_fields = ['first_name', 'last_name', 'email', 'employee_id', 
                    'department__name', 'position__title']
    ordering_fields = ['last_name', 'first_name', 'hire_date', 'salary', 
                      'department__name', 'position__title']
    ordering = ['last_name', 'first_name']
    
    def get_serializer_class(self):
        """Retourne le serializer approprié selon l'action"""
        if self.action == 'list':
            return EmployeeListSerializer
        elif self.action in ['create', 'update', 'partial_update']:
            return EmployeeCreateUpdateSerializer
        else:
            return EmployeeDetailSerializer
    
    def get_queryset(self):
        """Personnalise le queryset selon les paramètres de requête"""
        queryset = super().get_queryset()
        
        # Filtrage par statut actif/inactif
        active_only = self.request.query_params.get('active_only', None)
        if active_only and active_only.lower() == 'true':
            queryset = queryset.filter(status='active')
        
        # Filtrage par fourchette de salaire
        salary_min = self.request.query_params.get('salary_min', None)
        salary_max = self.request.query_params.get('salary_max', None)
        
        if salary_min:
            try:
                queryset = queryset.filter(salary__gte=float(salary_min))
            except ValueError:
                pass
        
        if salary_max:
            try:
                queryset = queryset.filter(salary__lte=float(salary_max))
            except ValueError:
                pass
        
        # Filtrage par années de service
        years_min = self.request.query_params.get('years_min', None)
        if years_min:
            try:
                from datetime import date, timedelta
                years_ago = date.today() - timedelta(days=int(years_min) * 365)
                queryset = queryset.filter(hire_date__lte=years_ago)
            except ValueError:
                pass
        
        return queryset
    
    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Retourne des statistiques sur les employés"""
        queryset = self.get_queryset()
        
        # Statistiques générales
        total_employees = queryset.count()
        active_employees = queryset.filter(status='active').count()
        
        # Répartition par département
        dept_stats = {}
        for dept in Department.objects.all():
            dept_stats[dept.name] = queryset.filter(department=dept).count()
        
        # Répartition par statut
        status_stats = {}
        for status_choice in Employee.STATUS_CHOICES:
            status_key = status_choice[0]
            status_label = status_choice[1]
            status_stats[status_label] = queryset.filter(status=status_key).count()
        
        # Répartition par type de contrat
        contract_stats = {}
        for contract_choice in Employee.CONTRACT_CHOICES:
            contract_key = contract_choice[0]
            contract_label = contract_choice[1]
            contract_stats[contract_label] = queryset.filter(contract_type=contract_key).count()
        
        # Salaire moyen
        from django.db.models import Avg, Min, Max
        salary_stats = queryset.aggregate(
            avg_salary=Avg('salary'),
            min_salary=Min('salary'),
            max_salary=Max('salary')
        )
        
        return Response({
            'total_employees': total_employees,
            'active_employees': active_employees,
            'department_distribution': dept_stats,
            'status_distribution': status_stats,
            'contract_distribution': contract_stats,
            'salary_statistics': {
                'average': float(salary_stats['avg_salary']) if salary_stats['avg_salary'] else 0,
                'minimum': float(salary_stats['min_salary']) if salary_stats['min_salary'] else 0,
                'maximum': float(salary_stats['max_salary']) if salary_stats['max_salary'] else 0,
            }
        })
    
    @action(detail=True, methods=['get'])
    def subordinates(self, request, pk=None):
        """Retourne tous les employés sous la responsabilité de cet employé"""
        employee = self.get_object()
        subordinates = employee.subordinates.all()
        serializer = EmployeeListSerializer(subordinates, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def change_status(self, request, pk=None):
        """Change le statut d'un employé"""
        employee = self.get_object()
        new_status = request.data.get('status')
        
        if new_status not in [choice[0] for choice in Employee.STATUS_CHOICES]:
            return Response(
                {'error': 'Statut invalide'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        employee.status = new_status
        employee.save()
        
        serializer = self.get_serializer(employee)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def search_advanced(self, request):
        """Recherche avancée d'employés"""
        queryset = self.get_queryset()
        
        # Recherche par nom complet
        full_name = request.query_params.get('full_name', None)
        if full_name:
            names = full_name.split()
            if len(names) >= 2:
                queryset = queryset.filter(
                    Q(first_name__icontains=names[0], last_name__icontains=names[1]) |
                    Q(first_name__icontains=names[1], last_name__icontains=names[0])
                )
            else:
                queryset = queryset.filter(
                    Q(first_name__icontains=full_name) | Q(last_name__icontains=full_name)
                )
        
        # Recherche par compétences (si on ajoute un champ compétences plus tard)
        # skills = request.query_params.get('skills', None)
        # if skills:
        #     queryset = queryset.filter(skills__icontains=skills)
        
        # Pagination
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = EmployeeListSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = EmployeeListSerializer(queryset, many=True)
        return Response(serializer.data)