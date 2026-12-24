# Building Quality Analyzer

You only need this if you want to change the app. To use it, [download the installer](https://github.com/ScratchSmith/quality-analyzer/releases/latest).

## What's inside

| Folder | What it is |
|---|---|
| `src` | The window (C#, WinForms + WebView2) |
| `ui` | Everything you see (HTML, CSS, JavaScript) and all the texts, in English and Spanish |
| `engine` | The analysis (Python + NumPy, reading audio through FFmpeg) |
| `instalador` | The installer (Inno Setup) |

Code comments are in Spanish.

## Before you start

Windows 10 or 11 (64-bit), [Git for Windows](https://gitforwindows.org) for the Bash terminal, and Python 3.14. Then add these, which are not in the repository:

- `lib/`: `Microsoft.Web.WebView2.Core.dll`, `Microsoft.Web.WebView2.WinForms.dll` and `WebView2Loader.dll` (x64), from the [WebView2 SDK 1.0.4370.26](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.4370.26).
- `tools/ffmpeg/`: `ffmpeg.exe`, `ffprobe.exe` and their DLLs, from an FFmpeg 9.1 **win64-lgpl-shared** build by [BtbN](https://github.com/BtbN/FFmpeg-Builds/releases).
- `tools/webview2/`: [`MicrosoftEdgeWebview2Setup.exe`](https://go.microsoft.com/fwlink/p/?LinkId=2124703). Installer only.

## Build it

```bash
python -m venv tools/venv
tools/venv/Scripts/python -m pip install pyinstaller==6.22.3 numpy==2.5.5
./build.sh engine                             # packs the engine
OUT=dist-0.5.1 PORTABLE=1 ./build.sh          # the app, ready to run
```

For the installer, open `instalador/instalador.iss` with [Inno Setup 6](https://jrsoftware.org/isinfo.php) and compile it.

## Careful with FFmpeg

**Compare** makes a 320 MP3 as its reference, and the result depends on the LAME version inside FFmpeg. If you switch to another build, check the scores again before trusting them (see `medir_ancla` in `engine/engine.py`).
