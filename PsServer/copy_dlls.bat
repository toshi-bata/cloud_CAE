@ECHO OFF
REM Copies the runtime DLLs of libmicrohttpd and HOOPS Solve/Access/Mesh next to PsServer.exe.
REM Usage: copy_dlls.bat <output folder>   (LIBMICRO_INSTALL_DIR and SAM_INSTALL_DIR must be set, see HC_VS2022.bat)
SETLOCAL
FOR %%I IN ("%~1") DO SET "OUT=%%~fI"
IF "%SAM_INSTALL_DIR%"=="" (
    ECHO copy_dlls.bat : error : SAM_INSTALL_DIR is not set. Open the solution with HC_VS2022.bat.
    EXIT /B 1
)
IF "%LIBMICRO_INSTALL_DIR%"=="" (
    ECHO copy_dlls.bat : error : LIBMICRO_INSTALL_DIR is not set. Open the solution with HC_VS2022.bat.
    EXIT /B 1
)
CALL :COPY "%LIBMICRO_INSTALL_DIR%\x86_64\VS2022\Release-dll" "%OUT%" "libmicrohttpd-dll.dll" || EXIT /B 1
CALL :COPY "%SAM_INSTALL_DIR%\bin" "%OUT%" "HoopsSAM_*.dll" || EXIT /B 1
CALL :COPY "%SAM_INSTALL_DIR%\thirdparty\intelmkl-2026.2.0-win64\bin" "%OUT%" "*.dll" || EXIT /B 1
CALL :COPY "%SAM_INSTALL_DIR%\thirdparty\intelopenmp-2026.2.0-win64\bin" "%OUT%" "libiomp5md.dll" || EXIT /B 1
CALL :COPY "%SAM_INSTALL_DIR%\thirdparty\hdf5-2.2.0-win64\bin" "%OUT%" "hdf5*.dll" || EXIT /B 1
CALL :COPY "%SAM_INSTALL_DIR%\thirdparty\cgns-4.5.2-win64\bin" "%OUT%" "cgnsdll.dll" || EXIT /B 1
CALL :COPY "%SAM_INSTALL_DIR%\thirdparty\zlib-1.3.2-win64\bin" "%OUT%" "z.dll" || EXIT /B 1
EXIT /B 0

:COPY
REM robocopy skips files that are already up to date. Exit codes below 8 mean success.
IF NOT EXIST "%~1" (
    ECHO copy_dlls.bat : error : folder not found: %~1
    EXIT /B 1
)
ROBOCOPY "%~1" "%~2" "%~3" /R:1 /W:1 /NP /NJH /NJS /NDL
IF ERRORLEVEL 8 EXIT /B 1
EXIT /B 0
