#if VER != EncodeVer(6, 7, 4)
  #error This installer requires Inno Setup 6.7.4
#endif
#ifndef PayloadDir
  #error PayloadDir is required
#endif
#ifndef BrandDir
  #error BrandDir is required
#endif
#ifndef OutputDir
  #error OutputDir is required
#endif
#ifndef AppVersion
  #define AppVersion "0.1.0"
#endif
#define AppGuid "{8EEC3F3B-7EB4-47F6-A6A0-492A9227C845}"

[Setup]
AppId={{8EEC3F3B-7EB4-47F6-A6A0-492A9227C845}
AppName=CaMundet
AppVersion={#AppVersion}
AppPublisher=CaMundet
AppPublisherURL=https://github.com/ErikLoewen/camundet
DefaultDirName={userappdata}\camunda-modeler\resources\plugins\camundet
AppendDefaultDirName=no
PrivilegesRequired=lowest
MinVersion=10.0
UsePreviousAppDir=yes
DisableDirPage=no
DisableProgramGroupPage=yes
DisableReadyPage=yes
DisableWelcomePage=no
UninstallFilesDir={localappdata}\CaMundet\Installer
UninstallDisplayIcon={localappdata}\CaMundet\Installer\CaMundet.ico
SetupIconFile={#BrandDir}\signet.ico
WizardImageFile={#BrandDir}\logo.bmp
WizardSmallImageFile={#BrandDir}\signet.bmp
WizardImageBackColor=$EDF5F7
WizardStyle=modern
ShowLanguageDialog=yes
LanguageDetectionMethod=uilanguage
CloseApplications=no
RestartApplications=no
SetupMutex=CaMundetSetup
Compression=lzma2/max
SolidCompression=yes
TimeStampsInUTC=yes
TouchDate=2026-11-28
TouchTime=00:00:00
OutputDir={#OutputDir}
OutputBaseFilename=CaMundet-v{#AppVersion}-Setup
VersionInfoProductName=CaMundet
VersionInfoVersion={#AppVersion}

[Languages]
Name: "de"; MessagesFile: "compiler:Languages\German.isl"
Name: "en"; MessagesFile: "compiler:Default.isl"

[Messages]
de.WelcomeLabel1=CaMundet installieren
de.WelcomeLabel2=Dieser Assistent installiert CaMundet für Ihr Benutzerprofil.%n%nDie Simulation läuft vollständig lokal. Node.js, npm und Lila müssen nicht zusätzlich installiert werden.%n%nBeenden Sie vor der Installation den Camunda Modeler. Er kann auch erst später heruntergeladen werden.
de.FinishedLabel=CaMundet wurde installiert. Starten Sie den Camunda Desktop Modeler, um das Plugin zu verwenden.%n%nModelle, Szenarien und Ergebnisse bleiben in Ihren Arbeitsordnern.
en.WelcomeLabel1=Install CaMundet
en.WelcomeLabel2=This wizard installs CaMundet for your user profile.%n%nSimulation runs entirely locally. No separate installation of Node.js, npm or Lila is needed.%n%nClose Camunda Modeler before installing. You may also download the Modeler later.
en.FinishedLabel=CaMundet has been installed. Start Camunda Desktop Modeler to use the plugin.%n%nModels, scenarios and results remain in your working folders.

[CustomMessages]
de.CustomProfile=Anderes Modeler-Profil verwenden (optional)
en.CustomProfile=Use a different Modeler profile (optional)
de.ProfileHelp=Nur für ein abweichendes Benutzerprofil: Wählen Sie dessen resources\plugins\camundet-Ordner. Der letzte Ordner muss camundet heißen.
en.ProfileHelp=For a custom user profile only: select its resources\plugins\camundet folder. The final folder must be named camundet.
de.CloseModeler=Bitte beenden Sie alle Camunda-Modeler-Fenster und versuchen Sie es erneut. Eine aktive oder nach einem Absturz verbliebene CaMundet-Laufzeitdatei blockiert Änderungen ebenfalls.
en.CloseModeler=Please close all Camunda Modeler windows and try again. An active CaMundet runtime file, or one left after a crash, also blocks changes.
de.UnsafeTarget=Dieses Ziel ist keine erkannte CaMundet-Installation oder enthält Verknüpfungen. Es bleibt unverändert. Wählen Sie einen neuen camundet-Ordner oder prüfen Sie die vorhandene Installation.
en.UnsafeTarget=This destination is not a recognized CaMundet installation or contains links. It will not be changed. Choose a new camundet folder or check the existing installation.
de.ChangeTarget=Deinstallieren Sie die bisherige grafische CaMundet-Installation, bevor Sie das Zielprofil wechseln. Ihre Arbeitsdateien bleiben erhalten.
en.ChangeTarget=Uninstall the existing graphical CaMundet installation before changing the target profile. Your working files will be kept.
de.UninstallBlocked=Die Deinstallation wurde nicht gestartet. %1
en.UninstallBlocked=Uninstallation was not started. %1

[Files]
Source: "{#PayloadDir}\*"; DestDir: "{app}"; Excludes: ".camundet-package"; Flags: ignoreversion recursesubdirs createallsubdirs touch
Source: "{#PayloadDir}\.camundet-package"; DestDir: "{app}"; Flags: ignoreversion touch uninsneveruninstall
Source: "{#BrandDir}\signet.ico"; DestDir: "{localappdata}\CaMundet\Installer"; DestName: "CaMundet.ico"; Flags: ignoreversion touch

[Code]
const
  ReparsePoint = $400;
  SnapshotProcesses = $2;

type
  TProcessEntry = record
    Size, Usage, ProcessId, DefaultHeapId, ModuleId, Threads, ParentProcessId: LongWord;
    Priority: Integer;
    Flags: LongWord;
    ExeFile: array[0..259] of Char;
  end;

function GetFileAttributes(Name: String): LongWord;
  external 'GetFileAttributesW@kernel32.dll stdcall';
function CreateSnapshot(Flags, ProcessId: LongWord): Integer;
  external 'CreateToolhelp32Snapshot@kernel32.dll stdcall';
function FirstProcess(Snapshot: Integer; var Entry: TProcessEntry): Boolean;
  external 'Process32FirstW@kernel32.dll stdcall';
function NextProcess(Snapshot: Integer; var Entry: TProcessEntry): Boolean;
  external 'Process32NextW@kernel32.dll stdcall';
function CloseHandle(Handle: Integer): Boolean;
  external 'CloseHandle@kernel32.dll stdcall';

var
  CustomProfile: TNewCheckBox;

function ModelerRunning: Boolean;
var Snapshot, I: Integer; Entry: TProcessEntry; Name: String;
begin
  Result := True;
  Snapshot := CreateSnapshot(SnapshotProcesses, 0);
  if Snapshot = -1 then exit;
  try
    Entry.Size := SizeOf(Entry);
    if not FirstProcess(Snapshot, Entry) then exit;
    repeat
      Name := '';
      for I := 0 to 259 do begin
        if Entry.ExeFile[I] = #0 then break;
        Name := Name + Entry.ExeFile[I];
      end;
      Name := Lowercase(Name);
      if (Name = 'camunda modeler.exe') or (Name = 'camunda-modeler.exe') then exit;
    until not NextProcess(Snapshot, Entry);
    Result := False;
  finally
    CloseHandle(Snapshot);
  end;
end;

function HasLinkedPath(Path: String): Boolean;
var Parent: String; Attributes: LongWord;
begin
  Result := False;
  repeat
    Attributes := GetFileAttributes(Path);
    if (Attributes <> $FFFFFFFF) and ((Attributes and ReparsePoint) <> 0) then begin
      Result := True; exit;
    end;
    Parent := ExtractFileDir(Path);
    if Parent = Path then exit;
    Path := Parent;
  until Path = '';
end;

function HasLinkedChildren(Path: String): Boolean;
var Found: TFindRec;
begin
  Result := False;
  if FindFirst(AddBackslash(Path) + '*', Found) then try
    repeat
      if (Found.Name <> '.') and (Found.Name <> '..') then begin
        if (Found.Attributes and ReparsePoint) <> 0 then begin Result := True; exit; end;
        if ((Found.Attributes and FILE_ATTRIBUTE_DIRECTORY) <> 0) and
          HasLinkedChildren(AddBackslash(Path) + Found.Name) then begin Result := True; exit; end;
      end;
    until not FindNext(Found);
  finally FindClose(Found); end;
end;

function OwnedTarget(Path: String): Boolean;
var Marker: AnsiString; Version: String; I, Dots, Digits: Integer;
begin
  Result := False;
  if not LoadStringFromFile(AddBackslash(Path) + '.camundet-package', Marker) then exit;
  if Copy(String(Marker), 1, 9) <> 'CaMundet ' then exit;
  Version := Trim(Copy(String(Marker), 10, MaxInt));
  Dots := 0; Digits := 0;
  for I := 1 to Length(Version) do begin
    if (Version[I] >= '0') and (Version[I] <= '9') then Digits := Digits + 1
    else if (Version[I] = '.') and (Digits > 0) then begin Dots := Dots + 1; Digits := 0; end
    else exit;
  end;
  Result := (Dots = 2) and (Digits > 0);
end;

function CheckTarget(Path: String): String;
var Found: TFindRec;
begin
  Result := '';
  if (CompareText(ExtractFileName(RemoveBackslashUnlessRoot(Path)), 'camundet') <> 0) or
    HasLinkedPath(Path) or FileExists(Path) then begin Result := CustomMessage('UnsafeTarget'); exit; end;
  if DirExists(Path) then begin
    if HasLinkedChildren(Path) then begin Result := CustomMessage('UnsafeTarget'); exit; end;
    { Empty destinations are safe; non-empty ones need the shared ZIP ownership marker. }
    if FindFirst(AddBackslash(Path) + '*', Found) then try
      repeat
        if (Found.Name <> '.') and (Found.Name <> '..') and not OwnedTarget(Path) then begin
          Result := CustomMessage('UnsafeTarget'); exit;
        end;
      until not FindNext(Found);
    finally FindClose(Found); end;
  end;
  if ModelerRunning then begin Result := CustomMessage('CloseModeler'); exit; end;
  if FindFirst(AddBackslash(Path) + 'plugin\.camundet-runtime-*.js', Found) then begin
    FindClose(Found); Result := CustomMessage('CloseModeler');
  end;
end;

procedure InitializeWizard;
begin
  CustomProfile := TNewCheckBox.Create(WizardForm);
  CustomProfile.Parent := WizardForm.WelcomePage;
  CustomProfile.Left := WizardForm.WelcomeLabel2.Left;
  CustomProfile.Top := WizardForm.WelcomePage.Height - ScaleY(36);
  CustomProfile.Width := WizardForm.WelcomeLabel2.Width;
  CustomProfile.Height := ScaleY(32);
  CustomProfile.Caption := CustomMessage('CustomProfile');
  WizardForm.SelectDirLabel.Caption := CustomMessage('ProfileHelp');
end;

function ShouldSkipPage(PageID: Integer): Boolean;
begin
  Result := (PageID = wpSelectDir) and not CustomProfile.Checked;
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
var Previous: String;
begin
  Result := CheckTarget(WizardDirValue);
  if Result <> '' then exit;
  if RegQueryStringValue(HKCU, 'Software\Microsoft\Windows\CurrentVersion\Uninstall\{#AppGuid}_is1', 'InstallLocation', Previous) and
    (CompareText(RemoveBackslashUnlessRoot(Previous), RemoveBackslashUnlessRoot(WizardDirValue)) <> 0) then
    Result := CustomMessage('ChangeTarget');
end;

function InitializeUninstall: Boolean;
var Problem: String;
begin
  repeat
    Problem := CheckTarget(ExpandConstant('{app}'));
    Result := Problem = '';
    if Result then exit;
    if UninstallSilent then exit;
  until MsgBox(FmtMessage(CustomMessage('UninstallBlocked'), [Problem]), mbError, MB_RETRYCANCEL) <> IDRETRY;
end;
