#!/bin/sh
# Start SecTools offline on this computer only (http://localhost).
cd "$(dirname "$0")/site" || exit 1
PORT="${PORT:-8787}"
URL="http://localhost:$PORT/"
if command -v python3 >/dev/null 2>&1; then PY=python3; elif command -v python >/dev/null 2>&1; then PY=python; else
  echo "Python 3 is required. Install it, or serve the site folder with any static web server."; exit 1
fi
echo "SecTools offline is running at $URL"
echo "Press Ctrl+C to stop."
( sleep 1; if command -v open >/dev/null 2>&1; then open "$URL"; elif command -v xdg-open >/dev/null 2>&1; then xdg-open "$URL" >/dev/null 2>&1; fi ) &
exec "$PY" -m http.server "$PORT" --bind 127.0.0.1
