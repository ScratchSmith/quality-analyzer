; Instalador de Quality Analyzer (Inno Setup 6). Usuario actual, sin permisos de administrador.
; Idioma: castellano si Windows está en español; si no, inglés.
#define AppVersion "0.5.1"
#define AppExe "Quality Analyzer.exe"
#define Origen "..\dist-" + AppVersion

[Setup]
AppId={{B7C0C6A3-2E1F-4C58-9D0B-5A1E77C4F210}
AppName=Quality Analyzer
AppVersion={#AppVersion}
AppVerName=Quality Analyzer {#AppVersion}
AppPublisher=ScratchSmith
AppPublisherURL=https://github.com/ScratchSmith
VersionInfoVersion={#AppVersion}
DefaultDirName={localappdata}\Programs\Quality Analyzer
DisableProgramGroupPage=yes
DisableDirPage=auto
PrivilegesRequired=lowest
OutputDir=salida
OutputBaseFilename=Quality-Analyzer-{#AppVersion}-Setup
SetupIconFile=..\src\app.ico
WizardSmallImageFile=gato-blanco-*.bmp
UninstallDisplayIcon={app}\{#AppExe}
Compression=lzma2/max
SolidCompression=yes
LZMANumBlockThreads=4
WizardStyle=modern
MinVersion=10.0
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
CloseApplications=yes
AppMutex=ScratchSmithQualityAnalyzer
LanguageDetectionMethod=uilanguage
ShowLanguageDialog=no

[Languages]
Name: "en"; MessagesFile: "compiler:Default.isl"
Name: "es"; MessagesFile: "compiler:Languages\Spanish.isl"

[CustomMessages]
en.InstalandoWebView=Installing a Microsoft component (WebView2)...
es.InstalandoWebView=Instalando un componente de Microsoft (WebView2)...

[Tasks]
Name: "escritorio"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
Source: "{#Origen}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "..\tools\webview2\MicrosoftEdgeWebview2Setup.exe"; DestDir: "{tmp}"; Flags: deleteafterinstall; Check: FaltaWebView

[Icons]
Name: "{autoprograms}\Quality Analyzer"; Filename: "{app}\{#AppExe}"
Name: "{autodesktop}\Quality Analyzer"; Filename: "{app}\{#AppExe}"; Tasks: escritorio

[Run]
Filename: "{tmp}\MicrosoftEdgeWebview2Setup.exe"; Parameters: "/silent /install"; StatusMsg: "{cm:InstalandoWebView}"; Check: FaltaWebView
Filename: "{app}\{#AppExe}"; Description: "{cm:LaunchProgram,Quality Analyzer}"; Flags: nowait postinstall skipifsilent

[Code]
const Clave = 'Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}';

function Tiene(Raiz: Integer; Ruta: String): Boolean;
var V: String;
begin
  Result := RegQueryStringValue(Raiz, Ruta + Clave, 'pv', V) and (V <> '') and (V <> '0.0.0.0');
end;

function FaltaWebView: Boolean;
begin
  Result := not (Tiene(HKLM32, 'SOFTWARE\') or Tiene(HKCU, 'Software\'));
end;

// Al desinstalar se borra la caché de la ventana; el idioma elegido se conserva y la música no se toca
procedure CurUninstallStepChanged(Paso: TUninstallStep);
begin
  if (Paso = usPostUninstall) and not UninstallSilent then
    DelTree(ExpandConstant('{localappdata}\ScratchSmith\QualityAnalyzer\WebView2'), True, True, True);
end;
