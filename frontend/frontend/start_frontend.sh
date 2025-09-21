#!/bin/bash
# start_frontend.sh
# Usage:
#   ./start_frontend.sh [dev|build|start|lint]
#   ./start_frontend.sh dev
# Notes:
#   - Simple wrapper around npm commands for cross-platform compatibility
#   - Ensures consistent startup experience across Windows and macOS/Linux

set -e

COMMAND=${1:-dev}

# Validate command
case "$COMMAND" in
  dev|build|start|lint)
    echo "Running: npm run $COMMAND"
    npm run "$COMMAND"
    ;;
  *)
    echo "Error: Unknown command '$COMMAND'"
    echo "Usage: ./start_frontend.sh [dev|build|start|lint]"
    exit 1
    ;;
esac