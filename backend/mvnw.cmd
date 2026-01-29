@REM Maven Wrapper script for Windows
@REM This allows running Maven without having it installed

@echo off
set ERROR_CODE=0

:init
@REM Find the project base dir
set MAVEN_PROJECTBASEDIR=%~dp0
IF NOT "%MAVEN_PROJECTBASEDIR%"=="" goto endInit

:endInit
mvn %*
if ERRORLEVEL 1 goto error
goto end

:error
set ERROR_CODE=1

:end
exit /B %ERROR_CODE%
