#!/data/data/com.termux/files/usr/bin/bash
set -Eeuo pipefail

REPO="contactochronoshield-cyber/csn-ia-app"
BRANCH="feature/lab-limpieza"
WORKFLOW="csn-ia-release.yml"
TAG="v1.7"
APK="CSN-IA-v1.7.apk"

cd "$HOME/csn-ia-app"

echo "=== CSN IA 1.7 | PUBLICACION ==="

command -v gh >/dev/null || { echo "Falta GitHub CLI (gh)."; exit 1; }
gh auth status >/dev/null || { echo "Inicia sesión con gh auth login."; exit 1; }

git checkout "$BRANCH"
git push origin "$BRANCH"

echo "=== Lanzando GitHub Actions ==="
OUTPUT=$(gh workflow run "$WORKFLOW" --ref "$BRANCH" --repo "$REPO" 2>&1)
echo "$OUTPUT"

RUN_ID=$(echo "$OUTPUT" | grep -oE 'runs/[0-9]+' | tail -1 | cut -d/ -f2)
if [ -z "$RUN_ID" ]; then
  echo "No pude obtener el ID de la ejecución."
  exit 1
fi

echo "=== Esperando compilación y publicación: $RUN_ID ==="
if ! gh run watch "$RUN_ID" --exit-status --repo "$REPO"; then
  echo "=== ERROR REAL DE LA COMPILACION ==="
  gh run view "$RUN_ID" --log-failed --repo "$REPO" || true
  echo "La Release no se ha confirmado. No se declara publicada."
  exit 1
fi

echo "=== Verificando GitHub Releases ==="
gh release view "$TAG" --repo "$REPO"

if ! gh release view "$TAG" --repo "$REPO" \
  --json assets --jq '.assets[].name' | grep -Fxq "$APK"; then
  echo "La ejecución terminó, pero no encuentro $APK en la Release."
  exit 1
fi

echo "PUBLICACION CONFIRMADA"
echo "https://github.com/$REPO/releases/tag/$TAG"
