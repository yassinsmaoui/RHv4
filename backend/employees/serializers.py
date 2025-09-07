from rest_framework import serializers
from .models import Employee, Department, Position
from django.contrib.auth.models import User


class DepartmentSerializer(serializers.ModelSerializer):
    """Serializer pour le modèle Department"""
    employee_count = serializers.ReadOnlyField()
    manager_name = serializers.SerializerMethodField()
    
    class Meta:
        model = Department
        fields = ['id', 'name', 'description', 'manager', 'manager_name', 
                 'employee_count', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']
    
    def get_manager_name(self, obj):
        """Retourne le nom complet du manager"""
        return obj.manager.full_name if obj.manager else None


class PositionSerializer(serializers.ModelSerializer):
    """Serializer pour le modèle Position"""
    department_name = serializers.CharField(source='department.name', read_only=True)
    employee_count = serializers.ReadOnlyField()
    
    class Meta:
        model = Position
        fields = ['id', 'title', 'description', 'department', 'department_name',
                 'salary_min', 'salary_max', 'employee_count', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']


class EmployeeListSerializer(serializers.ModelSerializer):
    """Serializer simplifié pour la liste des employés"""
    department_name = serializers.CharField(source='department.name', read_only=True)
    position_title = serializers.CharField(source='position.title', read_only=True)
    full_name = serializers.ReadOnlyField()
    years_of_service = serializers.ReadOnlyField()
    manager_name = serializers.SerializerMethodField()
    
    class Meta:
        model = Employee
        fields = ['id', 'employee_id', 'first_name', 'last_name', 'full_name',
                 'email', 'phone', 'department', 'department_name', 
                 'position', 'position_title', 'hire_date', 'salary', 
                 'status', 'contract_type', 'manager_name', 'years_of_service']
    
    def get_manager_name(self, obj):
        """Retourne le nom complet du manager"""
        return obj.manager.full_name if obj.manager else None


class EmployeeDetailSerializer(serializers.ModelSerializer):
    """Serializer détaillé pour un employé"""
    department_name = serializers.CharField(source='department.name', read_only=True)
    position_title = serializers.CharField(source='position.title', read_only=True)
    full_name = serializers.ReadOnlyField()
    years_of_service = serializers.ReadOnlyField()
    manager_name = serializers.SerializerMethodField()
    subordinates = serializers.SerializerMethodField()
    
    class Meta:
        model = Employee
        fields = ['id', 'employee_id', 'first_name', 'last_name', 'full_name',
                 'email', 'phone', 'date_of_birth', 'address',
                 'department', 'department_name', 'position', 'position_title',
                 'hire_date', 'salary', 'status', 'contract_type',
                 'manager', 'manager_name', 'subordinates', 'user',
                 'years_of_service', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at', 'years_of_service']
    
    def get_manager_name(self, obj):
        """Retourne le nom complet du manager"""
        return obj.manager.full_name if obj.manager else None
    
    def get_subordinates(self, obj):
        """Retourne la liste des employés sous la responsabilité de cet employé"""
        subordinates = obj.subordinates.all()
        return [{
            'id': emp.id,
            'employee_id': emp.employee_id,
            'full_name': emp.full_name,
            'position': emp.position.title
        } for emp in subordinates]
    
    def validate(self, data):
        """Validation personnalisée"""
        # Vérifier que le poste appartient au bon département
        if 'position' in data and 'department' in data:
            if data['position'].department != data['department']:
                raise serializers.ValidationError({
                    'position': f'Le poste "{data["position"]}" n\'appartient pas au département "{data["department"]}"'
                })
        
        # Vérifier que l'employé ne peut pas être son propre manager
        if 'manager' in data and self.instance:
            if data['manager'] == self.instance:
                raise serializers.ValidationError({
                    'manager': 'Un employé ne peut pas être son propre manager'
                })
        
        return data


class EmployeeCreateUpdateSerializer(serializers.ModelSerializer):
    """Serializer pour la création et modification d'employés"""
    
    class Meta:
        model = Employee
        fields = ['employee_id', 'first_name', 'last_name', 'email', 'phone',
                 'date_of_birth', 'address', 'department', 'position',
                 'hire_date', 'salary', 'status', 'contract_type', 'manager']
    
    def validate_employee_id(self, value):
        """Validation de l'ID employé"""
        # Vérifier l'unicité lors de la création
        if not self.instance and Employee.objects.filter(employee_id=value).exists():
            raise serializers.ValidationError("Cet ID employé existe déjà.")
        
        # Vérifier l'unicité lors de la modification (exclure l'instance actuelle)
        if self.instance and Employee.objects.filter(employee_id=value).exclude(id=self.instance.id).exists():
            raise serializers.ValidationError("Cet ID employé existe déjà.")
        
        return value
    
    def validate_email(self, value):
        """Validation de l'email"""
        # Vérifier l'unicité lors de la création
        if not self.instance and Employee.objects.filter(email=value).exists():
            raise serializers.ValidationError("Cet email est déjà utilisé.")
        
        # Vérifier l'unicité lors de la modification (exclure l'instance actuelle)
        if self.instance and Employee.objects.filter(email=value).exclude(id=self.instance.id).exists():
            raise serializers.ValidationError("Cet email est déjà utilisé.")
        
        return value
    
    def validate(self, data):
        """Validation personnalisée"""
        # Vérifier que le poste appartient au bon département
        if 'position' in data and 'department' in data:
            if data['position'].department != data['department']:
                raise serializers.ValidationError({
                    'position': f'Le poste "{data["position"]}" n\'appartient pas au département "{data["department"]}"'
                })
        
        # Vérifier que l'employé ne peut pas être son propre manager
        if 'manager' in data and self.instance:
            if data['manager'] == self.instance:
                raise serializers.ValidationError({
                    'manager': 'Un employé ne peut pas être son propre manager'
                })
        
        # Vérifier que le salaire est dans la fourchette du poste
        if 'position' in data and 'salary' in data:
            position = data['position']
            salary = data['salary']
            
            if position.salary_min and salary < position.salary_min:
                raise serializers.ValidationError({
                    'salary': f'Le salaire doit être supérieur ou égal à {position.salary_min}€'
                })
            
            if position.salary_max and salary > position.salary_max:
                raise serializers.ValidationError({
                    'salary': f'Le salaire doit être inférieur ou égal à {position.salary_max}€'
                })
        
        return data


class UserSerializer(serializers.ModelSerializer):
    """Serializer pour les utilisateurs Django"""
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'is_active']
        read_only_fields = ['id']