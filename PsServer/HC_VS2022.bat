SET HEXCHANGE_INSTALL_DIR=C:\SDK\Exchange\HOOPS_Exchange_2026.9.0
SET PARASOLID_INSTALL_DIR=C:\SDK\Parasolid\v35.1\kernel
SET LIBMICRO_INSTALL_DIR=C:\SDK\libmicrohttpd\libmicrohttpd-1.0.0-w32-bin
SET SAM_INSTALL_DIR=C:\SDK\Ceetron\SAM\HOOPS_Solve_Access_Mesh_4.2.1_Windows_x86-64_v142

REM Find Visual Studio 2022 (any edition)
SET "DEVENV="
PUSHD "%ProgramFiles(x86)%\Microsoft Visual Studio\Installer" || GOTO NOTFOUND
FOR /F "usebackq delims=" %%I IN (`.\vswhere.exe -latest -version "[17.0,18.0)" -property productPath`) DO SET "DEVENV=%%I"
POPD
IF NOT DEFINED DEVENV GOTO NOTFOUND

START "" "%DEVENV%" "%~dp0PsServer.sln"
EXIT /B 0

:NOTFOUND
ECHO Visual Studio 2022 was not found.
PAUSE
EXIT /B 1
