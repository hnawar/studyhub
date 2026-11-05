#!/usr/bin/env bash
# ============================================================================
# start.sh — Launch Malak's Year 8 Revision Hub (Coombe Girls' School)
# ============================================================================
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

echo "🔍 Running Curriculum & Question Bank Validator..."
python3 .agents/skills/curriculum-validator/scripts/validate_curriculum.py --sync

echo "🚀 Starting Malak's Year 8 Revision Hub..."
exec python3 server.py "$@"
