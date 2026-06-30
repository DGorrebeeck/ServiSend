@echo off
cd /d "%~dp0server"

if not exist ".env" (
    echo ERROR: .env file not found in the server folder.
    echo Copy server\.env.example to server\.env and fill in your credentials.
    pause
    exit /b 1
)

:: Use Python 3.12 if available, fall back to 3.11
set PYTHON=
where py >nul 2>&1
if %errorlevel% == 0 (
    py -3.12 --version >nul 2>&1
    if %errorlevel% == 0 set PYTHON=py -3.12
)
if "%PYTHON%"=="" (
    where py >nul 2>&1
    if %errorlevel% == 0 (
        py -3.11 --version >nul 2>&1
        if %errorlevel% == 0 set PYTHON=py -3.11
    )
)
if "%PYTHON%"=="" (
    echo ERROR: Python 3.11 or 3.12 is required but not found.
    echo.
    echo Python 3.14 is NOT supported yet - packages like asyncpg and pydantic
    echo do not have pre-built wheels for it and require a C/Rust compiler.
    echo.
    echo Install Python 3.12 from https://www.python.org/downloads/release/python-31213/
    echo Make sure to check "Add to PATH" during installation.
    pause
    exit /b 1
)

echo Using: %PYTHON%

if not exist "venv\Scripts\python.exe" (
    echo Creating Python virtual environment...
    %PYTHON% -m venv venv
    if errorlevel 1 (
        echo ERROR: Failed to create virtual environment.
        pause
        exit /b 1
    )
)

:: Verify the venv is on a compatible Python version
venv\Scripts\python.exe -c "import sys; exit(0 if sys.version_info >= (3,11) and sys.version_info < (3,13) else 1)" >nul 2>&1
if errorlevel 1 (
    echo Existing venv uses wrong Python version. Recreating...
    rmdir /s /q venv
    %PYTHON% -m venv venv
    if errorlevel 1 (
        echo ERROR: Failed to create virtual environment.
        pause
        exit /b 1
    )
)

:: Clear stale bytecode so new/changed files are always picked up
for /d /r "app" %%d in (__pycache__) do (
    if exist "%%d" rd /s /q "%%d"
)

echo Installing / updating dependencies...
venv\Scripts\python.exe -m pip install --upgrade pip --quiet
venv\Scripts\python.exe -m pip install -r requirements.txt --quiet
if errorlevel 1 (
    echo ERROR: Dependency installation failed. See output above.
    pause
    exit /b 1
)

echo.
echo Starting ServiSend API server...
echo Open http://localhost:8000/docs for the API docs
echo Press Ctrl+C to stop
echo.

venv\Scripts\uvicorn.exe app.main:app --host 0.0.0.0 --port 8000 --reload

pause
