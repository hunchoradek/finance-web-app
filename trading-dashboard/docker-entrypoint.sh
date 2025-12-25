#!/usr/bin/env bash
set -e

# Ensure BACKEND_URL has a default, export for envsubst
export BACKEND_URL="${BACKEND_URL:-http://backend:8000}"

if [ -f /etc/nginx/templates/default.conf.template ]; then
  # Only substitute BACKEND_URL to avoid touching $uri/$host etc.
  envsubst '${BACKEND_URL}' < /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf
fi

exec "$@"