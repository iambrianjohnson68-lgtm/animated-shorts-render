#!/bin/bash
# build people/<name>.blend on this PC (geometry only, no render): 3D-leg/people/make.sh ramesh
cd "$(dirname "$0")/.." || exit 1; export BLENDER_USER_RESOURCES="$(cygpath -m "$PWD")/assets/bl_user"
"$HOME/Tools/blender-5.3.1-windows-x64/blender.exe" -b --python-exit-code 1 -P people/make.py -- "$1" 2>&1 | grep -avE "^\[(INFO|DEBUG)|Deprecat|use_nodes|^$|Read blend"
