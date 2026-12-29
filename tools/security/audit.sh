#!/usr/bin/env bash
# Read-only. Never print matched credentials, contacts, captions or raw metadata.
set -euo pipefail
cd "$(dirname "$0")/../.."
python3 tools/security/release.py "$@"
