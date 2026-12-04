#!/data/data/com.termux/files/usr/bin/bash
set -e

cd ~/csn-ia-app

REPO="contactochronoshield-cyber/csn-ia-app"
TAG="v1.7"

echo "Actualizando código 1.7..."
git checkout feature/lab-limpieza
git pull --ff-only origin feature/lab-limpieza

echo "Compilando APK..."
cd android
gradle --no-daemon assembleDebug
cd ..

APK="android/app/build/outputs/apk/debug/app-debug.apk"

test -f "$APK" || {
  echo "ERROR: La compilación no generó el APK"
  exit 1
}

mkdir -p dist
cp "$APK" dist/CSN-IA-v1.7.apk

echo "Publicando CSN IA 1.7..."

if gh release view "$TAG" --repo "$REPO" >/dev/null 2>&1; then
  gh release upload "$TAG" \
    dist/CSN-IA-v1.7.apk \
    --repo "$REPO" \
    --clobber
else
  gh release create "$TAG" \
    dist/CSN-IA-v1.7.apk \
    --repo "$REPO" \
    --title "CSN IA 1.7" \
    --target feature/lab-limpieza \
    --notes "CSN IA 1.7. Actualización del laboratorio educativo con 34 lecciones nuevas verificadas."
fi

echo "PUBLICADO: https://github.com/contactochronoshield-cyber/csn-ia-app/releases/tag/v1.7"
