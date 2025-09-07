@echo off
echo ========================================
echo    Système de Gestion RH v4.0
echo ========================================
echo.

echo Vérification des prérequis...
echo.

REM Vérifier si Python est installé
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERREUR: Python n'est pas installé ou n'est pas dans le PATH
    echo Veuillez installer Python 3.8+ depuis https://python.org
    pause
    exit /b 1
)

REM Vérifier si Node.js est installé
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERREUR: Node.js n'est pas installé ou n'est pas dans le PATH
    echo Veuillez installer Node.js 16+ depuis https://nodejs.org
    pause
    exit /b 1
)

echo Python et Node.js détectés ✓
echo.

REM Vérifier si PostgreSQL est en cours d'exécution
echo Vérification de PostgreSQL...
sc query postgresql-x64-14 >nul 2>&1
if %errorlevel% neq 0 (
    echo ATTENTION: PostgreSQL ne semble pas être en cours d'exécution
    echo Assurez-vous que PostgreSQL est démarré avant de continuer
    echo.
)

echo Démarrage du backend Django...
echo.

REM Démarrer le backend
start "Backend Django" cmd /k "cd /d backend && if not exist venv (echo Création de l'environnement virtuel... && python -m venv venv) && venv\Scripts\activate && echo Installation des dépendances... && pip install -r requirements.txt && echo Application des migrations... && python manage.py migrate && echo Chargement des données de test... && python manage.py loaddata fixtures/initial_data.json && echo Démarrage du serveur Django... && python manage.py runserver"

REM Attendre un peu pour que le backend démarre
echo Attente du démarrage du backend...
timeout /t 5 /nobreak >nul

echo Démarrage du frontend React...
echo.

REM Démarrer le frontend
start "Frontend React" cmd /k "cd /d frontend && if not exist node_modules (echo Installation des dépendances... && npm install) && echo Démarrage du serveur de développement... && npm run dev"

echo.
echo ========================================
echo   Application en cours de démarrage
echo ========================================
echo.
echo Backend Django : http://localhost:8000
echo Frontend React : http://localhost:5173
echo.
echo Comptes de test :
echo - Admin : admin / admin123
echo - Manager : manager / manager123
echo.
echo Appuyez sur une touche pour fermer cette fenêtre...
pause >nul