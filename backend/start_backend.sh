#!/bin/bash
# start_backend.sh
# Usage:
#   ./start_backend.sh [dev|prod] [port] [app_module] [env_file]
#   ./start_backend.sh dev 8000 main:app .env
# Notes:
#   - Prefers `uv run --env-file` for fast runs with dotenv loading.
#   - Falls back to `uvicorn --env-file` (uvicorn[standard]) or `python -m uvicorn`.
#   - Dev: --reload. Prod: no reload, sets WEB_CONCURRENCY if unset from logical CPU count.

set -e

MODE=${1:-dev}
PORT=${2:-8000}
APP_MODULE=${3:-main:app}
ENV_FILE=${4:-.env}
HOST="0.0.0.0"

# Prepare dotenv flags if file exists
ENV_FLAGS=""
if [ -f "$ENV_FILE" ]; then
  ENV_FLAGS="--env-file $ENV_FILE"
else
  echo "Notice: ENV file '$ENV_FILE' not found; continuing without dotenv." >&2
fi

# In prod, set WEB_CONCURRENCY if absent (Uvicorn reads this)
if [ "$MODE" = "prod" ] && [ -z "$WEB_CONCURRENCY" ]; then
  # Get logical CPU count
  if [ "$(uname)" = "Darwin" ]; then
    # macOS
    LOGICAL_CPUS=$(sysctl -n hw.logicalcpu)
  else
    # Linux
    LOGICAL_CPUS=$(nproc 2>/dev/null || grep -c ^processor /proc/cpuinfo 2>/dev/null || echo 1)
  fi
  
  # Ensure it's at least 1
  if [ -z "$LOGICAL_CPUS" ] || [ "$LOGICAL_CPUS" -lt 1 ]; then
    LOGICAL_CPUS=1
  fi
  
  export WEB_CONCURRENCY=$LOGICAL_CPUS
fi

# Function to start with a specific command
start_with() {
  echo "Starting with $1 (mode=$MODE, port=$PORT)..." >&2
  "$@"
}

# 1) Prefer uv
if command -v uv >/dev/null 2>&1; then
  if [ "$MODE" = "dev" ]; then
    start_with uv run $ENV_FLAGS -- uvicorn $APP_MODULE --host $HOST --port $PORT --reload
  else
    start_with uv run $ENV_FLAGS -- uvicorn $APP_MODULE --host $HOST --port $PORT
  fi
  exit $?
fi

# 2) Fallback: uvicorn executable
if command -v uvicorn >/dev/null 2>&1; then
  if [ "$MODE" = "dev" ]; then
    start_with uvicorn $APP_MODULE --host $HOST --port $PORT --reload $ENV_FLAGS
  else
    start_with uvicorn $APP_MODULE --host $HOST --port $PORT $ENV_FLAGS
  fi
  exit $?
fi

# 3) Last resort: Python module invocations
if command -v python3 >/dev/null 2>&1; then
  if [ "$MODE" = "dev" ]; then
    start_with python3 -m uvicorn $APP_MODULE --host $HOST --port $PORT --reload $ENV_FLAGS
  else
    start_with python3 -m uvicorn $APP_MODULE --host $HOST --port $PORT $ENV_FLAGS
  fi
  exit $?
fi

if command -v python >/dev/null 2>&1; then
  if [ "$MODE" = "dev" ]; then
    start_with python -m uvicorn $APP_MODULE --host $HOST --port $PORT --reload $ENV_FLAGS
  else
    start_with python -m uvicorn $APP_MODULE --host $HOST --port $PORT $ENV_FLAGS
  fi
  exit $?
fi

echo "ERROR: Neither 'uv', 'uvicorn', 'python3', nor 'python' was found on PATH." >&2
echo "Install uv (https://docs.astral.sh/uv/) or uvicorn[standard] (pip/uv) and try again." >&2
exit 1