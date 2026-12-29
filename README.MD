# Cloud CAE demo
Cloud CAE demo is able to show a CAE workflow such as 3D data import, model editing, pre-process (mesh), solve and post-process using HOOPS & Ceetron SDKs.  
This demo is introduced in Tech Soft 3D YouTube channel<br>
https://www.youtube.com/watch?v=u2jEBdmtBO0

## Dependencies
### SDKs in use (version)
- HOOPS Visualize Web, formerly HOOPS Communicator (2026.9.0)
- HOOPS Exchange (2026.9.0)
- Parasolid (35.1)
- HOOPS Envision for Web, formerly Ceetron Envision for Web (6.4.0_b25f8829)
- HOOPS Solve/Access/Mesh, formerly Ceetron SAM (4.2.1, Windows x86-64 v142)
- Ceetron Envision for Desktop (1.9.0_e2e38f7d)

### Third paty module
- libmicrohttpd (1.0.0-w32-bin)
  https://ftp.gnu.org/gnu/libmicrohttpd/

## Setup
### Demo folders
&emsp;+ cloud_CAE<br>
&emsp;&emsp;+ css<br>
&emsp;&emsp;+ js<br>
&emsp;&emsp;+ PsServer<br>
&emsp;&emsp;+ Release<br>
&emsp;&emsp;&emsp;+ scheme (Locate schema folder from `Parasolid SDK\base`)<br>
&emsp;&emsp;&emsp;+ PsServer.exe<br>
&emsp;&emsp;&emsp;+ Parasolid dll files (locate all files in `Parasolid SDK\base\bin`)<br>
&emsp;&emsp;&emsp;+ Exchange dll files (locate all files in `Exchange SDK\bin\win64_v142`)<br>
&emsp;&emsp;&emsp;+ libmicrohttpd-dll.dll and HOOPS Solve/Access/Mesh dll files (copied by `PsServer\copy_dlls.bat` after the Release build)<br>
&emsp;&emsp;+ node_modules (created by `npm install`; includes the HOOPS Visualize Web viewer)<br>
&emsp;&emsp;+ CEW<br>
&emsp;&emsp;&emsp;+ Common (copy Common folder from `Envision Web SDK\Examples`)<br>
&emsp;&emsp;+ cloud_CAE.html<br>
&emsp;&emsp;+ HttpServer.js<br>
&emsp;&emsp;+ package.json<br>

### HOOPS Visualize Web
The viewer is installed from npm (`@ts3d-hoops/web-viewer-monolith`, version pinned in `package.json`), so copying files from the SDK package is no longer necessary.<br>
Run `npm run build:ts` after editing files in the `typescript` folder.

### Environment valiables
Register the following enviroment valiables<br>
    Name: `CEW_UG_MODEL_PATH`       Value: <Envision Web SDK>\TestModels\ (Put "\" at the last)<br>
    Name: `PS_SERVER_WORKING_DIR`   Value: C:\temp\PsServer\ (Create the folder if it doen't exist)

### PsServer
PsServer is a server side console application which is using HOOPS Exchange, Parasolid, HOOPS Solve/Access/Mesh. <br>
\* As of now, it will works on Windows only
`Release\PsServer.exe` in this repository was built with HOOPS Exchange 2024. Rebuild it to use the HOOPS Exchange 2026.9.0 and HOOPS Solve/Access/Mesh 4.2.1 dll files.<br>
If you want to rebuild ProcessServer or PsServer application<br>
1. Edit PsServer\HC_VS2022.bat according to your environment
2. Launch the `PsServer.sln` solution with VS2022 (toolset v143) using the above bat file
3. The Release build uses the `VS2022\Release-dll` library of libmicrohttpd. The static library needs exactly the same compiler version as PsServer, so it can fail to link (C1047)
4. Put `hoops_license.h` with a valid license key in `<HOOPS Solve/Access/Mesh SDK>\include\sam`. The key is compiled into PsServer.exe, so rebuild after changing it
5. Build the console application project (Release, x64)

### HOOPS Envision for Web - UG server
1. Put `hoops_license.h` with a valid license key in `<Envision Web SDK>\server\UgServer`
2. Launch the UG server using a command prompt<br>
    `cd …\server\UgServer`<br>
    `npm install`<br>
    `npm run startWin`<br>

### Ceetron Envision for Desktop
1. Overwrite .cpp, .h and .ui files in the QtDemoApp folder to <Envision Desktop SDK>\Examples\Qt\QtDemoApp
2. Open the project using QT Creator and Build 

## Start cloud_CAE for debug (without using ProcessServer)
1. Launch HTTP server using a command prompt<br>
    `cd …/cloud_CAE`<br>
    `npm install`<br>
    `npm start`<br>
2. Start PsServer.exe 8889 (giving a port number in command line argument)
3. Open (using Chrome)<br>
    http://localhost:8000/cloud_CAE.html?viewer=scs&instance=_empty.scs&debug=on&port=8889

