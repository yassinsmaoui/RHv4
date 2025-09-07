# Système de Gestion des Ressources Humaines (RH v4)

Une application web moderne de gestion des ressources humaines développée avec Django (backend) et React (frontend).

## 🚀 Fonctionnalités

### Gestion des Employés
- ✅ Liste complète des employés avec recherche et filtrage
- ✅ Ajout, modification et suppression d'employés
- ✅ Fiche détaillée de chaque employé
- ✅ Gestion du statut actif/inactif
- ✅ Calcul automatique de l'ancienneté et de l'âge

### Gestion des Départements
- ✅ CRUD complet des départements
- ✅ Affichage du nombre d'employés par département
- ✅ Gestion des managers de département

### Gestion des Postes
- ✅ CRUD complet des postes
- ✅ Gestion des salaires minimum et maximum
- ✅ Association avec les départements

### Authentification
- ✅ Système de connexion/déconnexion
- ✅ Gestion des sessions utilisateur
- ✅ Protection des routes

### Interface Utilisateur
- ✅ Design moderne et responsive avec Tailwind CSS
- ✅ Tableau de bord avec statistiques
- ✅ Navigation intuitive
- ✅ Notifications toast
- ✅ Composants réutilisables

## 🛠️ Technologies Utilisées

### Backend
- **Django 4.2** - Framework web Python
- **Django REST Framework** - API REST
- **PostgreSQL** - Base de données
- **Django CORS Headers** - Gestion CORS
- **psycopg2** - Adaptateur PostgreSQL

### Frontend
- **React 18** - Bibliothèque UI
- **Vite** - Outil de build
- **React Router** - Routage
- **TanStack Query** - Gestion d'état et cache
- **Axios** - Client HTTP
- **Tailwind CSS** - Framework CSS
- **Lucide React** - Icônes
- **React Hot Toast** - Notifications
- **React Hook Form** - Gestion des formulaires
- **clsx** - Utilitaire de classes CSS

## 📋 Prérequis

- **Python 3.8+**
- **Node.js 16+**
- **PostgreSQL 12+**
- **Git**

## 🚀 Installation et Configuration

### 1. Cloner le projet

```bash
git clone <url-du-repo>
cd RHv4
```

### 2. Configuration de la base de données

1. Créer une base de données PostgreSQL :

```sql
CREATE DATABASE rh_system;
CREATE USER rh_user WITH PASSWORD 'votre_mot_de_passe';
GRANT ALL PRIVILEGES ON DATABASE rh_system TO rh_user;
```

2. Créer un fichier `.env` dans le dossier `backend/` :

```env
DEBUG=True
SECRET_KEY=votre_secret_key_django
DB_NAME=rh_system
DB_USER=rh_user
DB_PASSWORD=votre_mot_de_passe
DB_HOST=localhost
DB_PORT=5432
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

### 3. Configuration du Backend

```bash
# Aller dans le dossier backend
cd backend

# Créer un environnement virtuel
python -m venv venv

# Activer l'environnement virtuel
# Sur Windows :
venv\Scripts\activate
# Sur macOS/Linux :
source venv/bin/activate

# Installer les dépendances
pip install -r requirements.txt

# Appliquer les migrations
python manage.py makemigrations
python manage.py migrate

# Créer un superutilisateur
python manage.py createsuperuser

# Charger les données de test (optionnel)
python manage.py loaddata fixtures/initial_data.json
```

### 4. Configuration du Frontend

```bash
# Aller dans le dossier frontend
cd ../frontend

# Installer les dépendances
npm install
```

## 🏃‍♂️ Lancement de l'application

### Démarrer le Backend

```bash
cd backend
# Activer l'environnement virtuel si ce n'est pas fait
venv\Scripts\activate  # Windows
# source venv/bin/activate  # macOS/Linux

# Lancer le serveur Django
python manage.py runserver
```

Le backend sera accessible sur : http://localhost:8000

### Démarrer le Frontend

```bash
cd frontend
# Lancer le serveur de développement
npm run dev
```

Le frontend sera accessible sur : http://localhost:5173

## 📊 Schéma de Base de Données

### Modèle Employee (Employé)

```python
class Employee(models.Model):
    employee_id = models.CharField(max_length=20, unique=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20, blank=True)
    birth_date = models.DateField(null=True, blank=True)
    hire_date = models.DateField()
    address = models.TextField(blank=True)
    salary = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    department = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True)
    position = models.ForeignKey(Position, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
```

### Modèle Department (Département)

```python
class Department(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    manager = models.ForeignKey(Employee, on_delete=models.SET_NULL, null=True, blank=True)
    budget = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
```

### Modèle Position (Poste)

```python
class Position(models.Model):
    title = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    department = models.ForeignKey(Department, on_delete=models.CASCADE)
    min_salary = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    max_salary = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
```

## 🔗 API Endpoints

### Authentification
- `POST /api/auth/login/` - Connexion
- `POST /api/auth/logout/` - Déconnexion
- `GET /api/auth/user/` - Profil utilisateur

### Employés
- `GET /api/employees/` - Liste des employés
- `POST /api/employees/` - Créer un employé
- `GET /api/employees/{id}/` - Détails d'un employé
- `PUT /api/employees/{id}/` - Modifier un employé
- `DELETE /api/employees/{id}/` - Supprimer un employé

### Départements
- `GET /api/departments/` - Liste des départements
- `POST /api/departments/` - Créer un département
- `GET /api/departments/{id}/` - Détails d'un département
- `PUT /api/departments/{id}/` - Modifier un département
- `DELETE /api/departments/{id}/` - Supprimer un département

### Postes
- `GET /api/positions/` - Liste des postes
- `POST /api/positions/` - Créer un poste
- `GET /api/positions/{id}/` - Détails d'un poste
- `PUT /api/positions/{id}/` - Modifier un poste
- `DELETE /api/positions/{id}/` - Supprimer un poste

## 🧪 Tests

### Backend

```bash
cd backend
python manage.py test
```

### Frontend

```bash
cd frontend
npm run test
```

## 📦 Build de Production

### Backend

1. Configurer les variables d'environnement pour la production
2. Collecter les fichiers statiques :

```bash
python manage.py collectstatic
```

### Frontend

```bash
cd frontend
npm run build
```

## 🔧 Configuration Avancée

### Variables d'Environnement Backend

| Variable | Description | Défaut |
|----------|-------------|---------|
| `DEBUG` | Mode debug Django | `False` |
| `SECRET_KEY` | Clé secrète Django | Requis |
| `DB_NAME` | Nom de la base de données | `rh_system` |
| `DB_USER` | Utilisateur de la base de données | `rh_user` |
| `DB_PASSWORD` | Mot de passe de la base de données | Requis |
| `DB_HOST` | Hôte de la base de données | `localhost` |
| `DB_PORT` | Port de la base de données | `5432` |
| `ALLOWED_HOSTS` | Hôtes autorisés | `localhost` |
| `CORS_ALLOWED_ORIGINS` | Origines CORS autorisées | `http://localhost:5173` |

### Configuration Frontend

Le frontend utilise Vite avec les configurations suivantes :

- **Port de développement** : 5173
- **API Backend** : http://localhost:8000
- **Hot Reload** : Activé
- **Proxy API** : Configuré automatiquement

## 🐛 Dépannage

### Problèmes Courants

1. **Erreur de connexion à la base de données**
   - Vérifier que PostgreSQL est démarré
   - Vérifier les credentials dans le fichier `.env`
   - Vérifier que la base de données existe

2. **Erreur CORS**
   - Vérifier la configuration `CORS_ALLOWED_ORIGINS` dans le backend
   - S'assurer que le frontend utilise le bon port

3. **Erreur 404 sur les routes React**
   - Vérifier que React Router est correctement configuré
   - S'assurer que toutes les routes sont définies dans `App.jsx`

4. **Erreur d'installation des dépendances**
   - Supprimer `node_modules` et `package-lock.json`, puis relancer `npm install`
   - Pour Python, recréer l'environnement virtuel

### Logs

- **Backend** : Les logs Django s'affichent dans la console
- **Frontend** : Les logs Vite s'affichent dans la console du navigateur

## 📝 Données de Test

Pour faciliter les tests, vous pouvez utiliser ces comptes de démonstration :

- **Admin** : admin / admin123
- **Manager** : manager / manager123
- **Employee** : employee / employee123

## 🤝 Contribution

1. Fork le projet
2. Créer une branche pour votre fonctionnalité (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 👥 Équipe

- **Développeur Full-Stack** - Développement initial

## 📞 Support

Pour toute question ou problème, veuillez ouvrir une issue sur GitHub ou contacter l'équipe de développement.

---

**Version** : 4.0.0  
**Dernière mise à jour** : Janvier 2025