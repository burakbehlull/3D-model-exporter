@echo off
REM Build script for 3D Model Exporter v0.0.6

set VERSION=0.0.6
set BUILD_DIR=build
set DIST_DIR=dist
set PACKAGE_NAME=3D-Model-Exporter-v%VERSION%

echo 🚀 Building 3D Model Exporter v%VERSION%
echo ========================================

REM Clean previous builds
echo 🧹 Cleaning previous builds...
if exist %BUILD_DIR% rmdir /s /q %BUILD_DIR%
if exist %DIST_DIR% rmdir /s /q %DIST_DIR%
mkdir %BUILD_DIR%
mkdir %DIST_DIR%

REM Copy essential files
echo 📦 Copying files...
copy manifest.json %BUILD_DIR%\
copy popup.html %BUILD_DIR%\
copy popup.js %BUILD_DIR%\
copy content.js %BUILD_DIR%\
copy inject.js %BUILD_DIR%\
xcopy /E /I lib %BUILD_DIR%\lib
xcopy /E /I icons %BUILD_DIR%\icons

REM Copy documentation
echo 📚 Copying documentation...
copy README.md %BUILD_DIR%\
copy CHANGELOG.md %BUILD_DIR%\
copy RELEASE-NOTES-v%VERSION%.md %BUILD_DIR%\
copy VERSION %BUILD_DIR%\
if exist LICENSE copy LICENSE %BUILD_DIR%\

REM Create package (requires PowerShell)
echo 📦 Creating package...
powershell -Command "Compress-Archive -Path '%BUILD_DIR%\*' -DestinationPath '%DIST_DIR%\%PACKAGE_NAME%.zip' -Force"

echo.
echo ✅ Build complete!
echo 📦 Package: %DIST_DIR%\%PACKAGE_NAME%.zip
echo.
echo 🎉 Ready for release!
pause
