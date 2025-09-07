@echo off
echo ========================================
echo   Configuration Système RH v4.0
echo ========================================
echo.

echo Ce script va configurer automatiquement l'application RH.
echo Assurez-vous d'avoir :
echo - Python 3.8+ installé
echo - Node.js 16+ installé
echo - PostgreSQL 12+ installé et en cours d'exécution
echo.
pause

echo Configuration du backend...
echo.

REM Aller dans le dossier backend
cd /d backend

REM Créer l'environnement virtuel
echo Création de l'environnement virtuel Python...
python -m venv venv
if %errorlevel% neq 0 (
    echo ERREUR: Impossible de créer l'environnement virtuel
    pause
    exit /b 1
)

REM Activer l'environnement virtuel
echo Activation de l'environnement virtuel...
call venv\Scripts\activate

REM Installer les dépendances
echo Installation des dépendances Python...
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo ERREUR: Impossible d'installer les dépendances Python
    pause
    exit /b 1
)

REM Créer le fichier .env s'il n'existe pas
if not exist .env (
    echo Création du fichier de configuration .env...
    (
        echo DEBUG=True
        echo SECRET_KEY=django-insecure-change-this-in-production-123456789
        echo DB_NAME=rh_system
        echo DB_USER=rh_user
        echo DB_PASSWORD=rh_password
        echo DB_HOST=localhost
        echo DB_PORT=5432
        echo ALLOWED_HOSTS=localhost,127.0.0.1
        echo CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
    ) > .env
    echo.
    echo IMPORTANT: Fichier .env créé avec des valeurs par défaut.
    echo Veuillez modifier les paramètres de base de données selon votre configuration.
    echo Fichier: backend\.env
    echo.
    pause
)

REM Appliquer les migrations
echo Application des migrations de base de données...
python manage.py makemigrations
python manage.py migrate
if %errorlevel% neq 0 (
    echo ERREUR: Impossible d'appliquer les migrations
    echo Vérifiez votre configuration de base de données dans le fichier .env
    pause
    exit /b 1
)

REM Créer un superutilisateur
echo.
echo Création d'un compte administrateur...
echo Utilisez les informations suivantes :
echo Username: admin
echo Email: admin@rhsystem.com
echo Password: admin123
echo.
python manage.py createsuperuser --username admin --email admin@rhsystem.com

REM Charger les données de test
echo Chargement des données de test...
python manage.py loaddata fixtures/initial_data.json
if %errorlevel% neq 0 (
    echo ATTENTION: Impossible de charger les données de test
    echo L'application fonctionnera mais sans données d'exemple
)

REM Retourner au dossier racine
cd ..

echo.
echo Configuration du frontend...
echo.

REM Aller dans le dossier frontend
cd frontend

REM Installer les dépendances Node.js
echo Installation des dépendances Node.js...
npm install
if %errorlevel% neq 0 (
    echo ERREUR: Impossible d'installer les dépendances Node.js
    pause
    exit /b 1
)

REM Retourner au dossier racine
cd ..

echo.
echo ========================================
echo      Configuration terminée !
echo ========================================
echo.
echo L'application est maintenant configurée.
echo.
echo Pour démarrer l'application :
echo 1. Double-cliquez sur start.bat
echo 2. Ou utilisez les commandes manuelles dans le README.md
echo.
echo URLs d'accès :
echo - Frontend : http://localhost:5173
echo - Backend : http://localhost:8000
echo - Admin Django : http://localhost:8000/admin
echo.
echo Comptes de test :
echo - Admin : admin / admin123
echo - Manager : manager / manager123
echo.
echo Consultez le fichier README.md pour plus d'informations.
echo.
pause