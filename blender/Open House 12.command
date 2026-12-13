#!/bin/zsh
cd "$(dirname "$0")"
exec /Applications/Blender.app/Contents/MacOS/Blender "$PWD/House 12.blend" --python "$PWD/House controls.py"
