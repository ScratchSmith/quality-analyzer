#!/bin/bash
# Copyright (C) 2026 ScratchSmith - SPDX-License-Identifier: GPL-3.0-or-later
# Uso: ./build.sh          compila la ventana con el compilador que trae Windows (salida en dist)
#      ./build.sh test     igual, pero fuera de pantalla y sin sonido (salida en dist-test)
#      ./build.sh engine   empaqueta el motor con PyInstaller (salida en tools/motor)
set -e; cd "$(dirname "$0")"
if [ "$1" = engine ]; then
  ${PY:-tools/venv/Scripts/python} -m PyInstaller --noconfirm --log-level ERROR --onedir --console --name engine --icon "$(pwd -W)/src/app.ico" --distpath tools/motor --workpath tools/trabajo --specpath tools --exclude-module tkinter --exclude-module unittest --exclude-module numpy.f2py engine/engine.py
  echo "Hecho: tools/motor"; exit
fi
OUT=${OUT:-dist}; DEF=(); [ "$1" = test ] && OUT=dist-test && DEF=(-define:TEST)
mkdir -p $OUT/engine $OUT/ui
cp lib/*.dll $OUT/
cp ui/* $OUT/ui/
# Con PORTABLE=1 lleva el motor empaquetado y ffmpeg (no necesita Python); sin él, engine.py con el Python del PC
if [ -n "$PORTABLE" ]; then cp -r tools/motor/engine/. $OUT/engine/; cp tools/ffmpeg/*.exe tools/ffmpeg/*.dll $OUT/engine/; mkdir -p $OUT/licenses; cp -r licenses/. $OUT/licenses/; cp LICENSE $OUT/LICENSE.txt
else cp engine/engine.py $OUT/engine/; fi
MSYS2_ARG_CONV_EXCL='*' /c/Windows/Microsoft.NET/Framework64/v4.0.30319/csc.exe -nologo -target:winexe -platform:x64 -optimize+ "${DEF[@]}" "-win32icon:src\\app.ico" "-win32manifest:src\\app.manifest" \
 -r:System.Web.Extensions.dll -r:$OUT\\Microsoft.Web.WebView2.Core.dll -r:$OUT\\Microsoft.Web.WebView2.WinForms.dll "-out:$OUT\\Quality Analyzer.exe" "src\\QualityAnalyzer.cs"
echo "Hecho: $OUT"
