@echo off
setlocal
cd /d "%~dp0"
for %%t in ("%~dp0..\Sport\.tools") do set "TOOLS=%%~ft"
for /d %%j in ("%TOOLS%\java\jdk-17*") do set "JAVA_HOME=%%~fj"
set "ANDROID_HOME=%TOOLS%\sdk"
set "ANDROID_USER_HOME=%~dp0.checks\android-user"
set "GRADLE_USER_HOME=%~dp0.checks\gradle"
set "GRADLE_RO_DEP_CACHE=%TOOLS%\gradle-home\caches"
set "PATH=%JAVA_HOME%\bin;%PATH%"
call "%TOOLS%\gradle-8.13\bin\gradle.bat" --offline --console=plain %*
exit /b %errorlevel%
