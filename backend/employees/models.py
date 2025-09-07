from django.db import models
from django.contrib.auth.models import User
from django.core.validators import RegexValidator


class Department(models.Model):
    """Modèle pour les départements de l'entreprise"""
    name = models.CharField(
        max_length=100, 
        unique=True,
        verbose_name="Nom du département",
        help_text="Nom du département (ex: Ressources Humaines, IT, Marketing)"
    )
    description = models.TextField(
        blank=True, 
        null=True,
        verbose_name="Description",
        help_text="Description détaillée du département"
    )
    manager = models.ForeignKey(
        'Employee', 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='managed_departments',
        verbose_name="Responsable du département"
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Date de création")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Dernière modification")

    class Meta:
        verbose_name = "Département"
        verbose_name_plural = "Départements"
        ordering = ['name']

    def __str__(self):
        return self.name

    @property
    def employee_count(self):
        """Retourne le nombre d'employés dans ce département"""
        return self.employees.count()


class Position(models.Model):
    """Modèle pour les postes/fonctions dans l'entreprise"""
    title = models.CharField(
        max_length=100,
        verbose_name="Titre du poste",
        help_text="Titre du poste (ex: Développeur Senior, Chef de projet)"
    )
    description = models.TextField(
        blank=True, 
        null=True,
        verbose_name="Description du poste",
        help_text="Description détaillée des responsabilités"
    )
    department = models.ForeignKey(
        Department, 
        on_delete=models.CASCADE,
        related_name='positions',
        verbose_name="Département"
    )
    salary_min = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        null=True, 
        blank=True,
        verbose_name="Salaire minimum",
        help_text="Salaire minimum pour ce poste en euros"
    )
    salary_max = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        null=True, 
        blank=True,
        verbose_name="Salaire maximum",
        help_text="Salaire maximum pour ce poste en euros"
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Date de création")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Dernière modification")

    class Meta:
        verbose_name = "Poste"
        verbose_name_plural = "Postes"
        ordering = ['department__name', 'title']
        unique_together = ['title', 'department']

    def __str__(self):
        return f"{self.title} - {self.department.name}"

    @property
    def employee_count(self):
        """Retourne le nombre d'employés occupant ce poste"""
        return self.employees.count()


class Employee(models.Model):
    """Modèle pour les employés de l'entreprise"""
    
    # Choix pour le statut de l'employé
    STATUS_CHOICES = [
        ('active', 'Actif'),
        ('inactive', 'Inactif'),
        ('on_leave', 'En congé'),
        ('terminated', 'Licencié'),
    ]
    
    # Choix pour le type de contrat
    CONTRACT_CHOICES = [
        ('cdi', 'CDI'),
        ('cdd', 'CDD'),
        ('stage', 'Stage'),
        ('freelance', 'Freelance'),
    ]

    # Informations personnelles
    employee_id = models.CharField(
        max_length=20, 
        unique=True,
        verbose_name="ID Employé",
        help_text="Identifiant unique de l'employé (ex: EMP001)"
    )
    first_name = models.CharField(
        max_length=50,
        verbose_name="Prénom"
    )
    last_name = models.CharField(
        max_length=50,
        verbose_name="Nom de famille"
    )
    email = models.EmailField(
        unique=True,
        verbose_name="Email professionnel"
    )
    phone = models.CharField(
        max_length=20,
        blank=True,
        validators=[RegexValidator(
            regex=r'^\+?1?\d{9,15}$',
            message="Le numéro de téléphone doit être au format: '+999999999'. Jusqu'à 15 chiffres autorisés."
        )],
        verbose_name="Téléphone"
    )
    date_of_birth = models.DateField(
        null=True, 
        blank=True,
        verbose_name="Date de naissance"
    )
    address = models.TextField(
        blank=True,
        verbose_name="Adresse"
    )
    
    # Informations professionnelles
    department = models.ForeignKey(
        Department, 
        on_delete=models.PROTECT,
        related_name='employees',
        verbose_name="Département"
    )
    position = models.ForeignKey(
        Position, 
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name='employees',
        verbose_name="Poste"
    )
    hire_date = models.DateField(
        verbose_name="Date d'embauche"
    )
    salary = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        verbose_name="Salaire",
        help_text="Salaire annuel brut en euros"
    )
    status = models.CharField(
        max_length=20, 
        choices=STATUS_CHOICES, 
        default='active',
        verbose_name="Statut"
    )
    contract_type = models.CharField(
        max_length=20, 
        choices=CONTRACT_CHOICES, 
        default='cdi',
        verbose_name="Type de contrat"
    )
    manager = models.ForeignKey(
        'self', 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='subordinates',
        verbose_name="Manager direct"
    )
    
    # Relation avec le système d'authentification Django (optionnel)
    user = models.OneToOneField(
        User, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        verbose_name="Compte utilisateur",
        help_text="Compte utilisateur associé pour l'accès au système"
    )
    
    # Métadonnées
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Date de création")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Dernière modification")
    
    class Meta:
        verbose_name = "Employé"
        verbose_name_plural = "Employés"
        ordering = ['last_name', 'first_name']
        indexes = [
            models.Index(fields=['employee_id']),
            models.Index(fields=['email']),
            models.Index(fields=['department', 'position']),
            models.Index(fields=['status']),
        ]

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.employee_id})"

    @property
    def full_name(self):
        """Retourne le nom complet de l'employé"""
        return f"{self.first_name} {self.last_name}"

    @property
    def years_of_service(self):
        """Calcule le nombre d'années de service"""
        from datetime import date
        today = date.today()
        return today.year - self.hire_date.year - ((today.month, today.day) < (self.hire_date.month, self.hire_date.day))

    def clean(self):
        """Validation personnalisée du modèle"""
        from django.core.exceptions import ValidationError
        
        # Vérifier que le poste appartient au bon département
        if self.position and self.department and self.position.department != self.department:
            raise ValidationError({
                'position': f'Le poste "{self.position}" n\'appartient pas au département "{self.department}"'
            })
        
        # Vérifier que le salaire est dans la fourchette du poste
        if self.position and self.salary:
            if self.position.salary_min and self.salary < self.position.salary_min:
                raise ValidationError({
                    'salary': f'Le salaire doit être supérieur ou égal à {self.position.salary_min}€'
                })
            if self.position.salary_max and self.salary > self.position.salary_max:
                raise ValidationError({
                    'salary': f'Le salaire doit être inférieur ou égal à {self.position.salary_max}€'
                })

    def save(self, *args, **kwargs):
        """Surcharge de la méthode save pour validation"""
        self.full_clean()
        super().save(*args, **kwargs)