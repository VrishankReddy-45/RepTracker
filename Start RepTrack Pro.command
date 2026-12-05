#!/bin/bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
url="http://127.0.0.1:8000"

if ! command -v python3 >/dev/null || ! python3 -c 'import sys; sys.exit(sys.version_info < (3, 11))'; then
  echo "Install Python 3.11 or later, then open this launcher again." >&2
  exit 1
fi

if [ ! -x .venv/bin/python ]; then
  python3 -m venv .venv
fi
if ! cmp -s requirements.txt .venv/reptrack-installed-requirements.txt; then
  .venv/bin/python -m pip install -r requirements.txt
  cp requirements.txt .venv/reptrack-installed-requirements.txt
fi

if /usr/bin/nc -z 127.0.0.1 8000; then
  echo "Port 8000 is already in use. Stop the other server before starting this copy." >&2
  exit 1
fi

.venv/bin/python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null || true' EXIT
trap 'exit 130' INT TERM
for ((attempt=0; attempt<60; attempt++)); do
  if ! kill -0 "$server_pid" 2>/dev/null; then
    wait "$server_pid"
    exit 1
  fi
  if /usr/bin/curl -fsS "$url/api/health" >/dev/null 2>&1; then
    echo "RepTrack Pro is running at $url. Keep this window open while using it."
    if [ "${REPTRACK_NO_BROWSER:-0}" != 1 ]; then
      /usr/bin/open "$url" || true
    fi
    wait "$server_pid"
    exit
  fi
  sleep 0.25
done
echo "RepTrack Pro did not become ready. Check the server output above." >&2
exit 1
