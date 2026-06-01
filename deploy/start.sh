#!/usr/bin/env sh
set -e

# Render injects $PORT; default to 10000 locally.
export PORT="${PORT:-10000}"

# Render only PORT (keep nginx's own $uri/$host variables intact).
envsubst '${PORT}' \
    < /etc/nginx/templates/default.conf.template \
    > /etc/nginx/conf.d/default.conf
rm -f /etc/nginx/sites-enabled/default 2>/dev/null || true

# Start the backend on an internal port, then nginx in the foreground.
uvicorn app.main:app --host 127.0.0.1 --port 9001 &
exec nginx -g 'daemon off;'
