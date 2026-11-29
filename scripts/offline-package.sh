#!/bin/sh
# Package the static export in ./out as a downloadable offline edition.
# Usage: sh scripts/offline-package.sh  (after `npm run build`)
# Writes out/download/sectools-offline.zip and its .sha256 checksum.
set -eu
root="$(cd "$(dirname "$0")/.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
pkg="$work/sectools-offline"
mkdir -p "$pkg/site"
# Share images and previous downloads are not needed offline.
(cd "$root/out" && tar --exclude=./og --exclude=./download --exclude=./CNAME -cf - .) | (cd "$pkg/site" && tar -xf -)
cp "$root/offline/README.txt" "$root/offline/serve.ps1" "$root/offline/start-windows.bat" "$root/offline/start-mac-linux.sh" "$pkg/"
chmod +x "$pkg/start-mac-linux.sh"
(cd "$work" && zip -qr -9 sectools-offline.zip sectools-offline)
mkdir -p "$root/out/download"
mv "$work/sectools-offline.zip" "$root/out/download/"
(cd "$root/out/download" && sha256sum sectools-offline.zip > sectools-offline.zip.sha256)
ls -l "$root/out/download"
