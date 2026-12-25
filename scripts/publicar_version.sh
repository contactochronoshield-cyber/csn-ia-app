#!/data/data/com.termux/files/usr/bin/bash
# Uso: bash scripts/publicar_version.sh 1.9.8   (antes escribe release-notes/v1.9.8.md)
V="$1"; G=android/app/build.gradle
[ -n "$V" ] || { echo "Uso: bash scripts/publicar_version.sh X.Y.Z"; exit 1; }
cd ~/csn-ia-app || exit 1
[ -f release-notes/v$V.md ] || { echo "Falta release-notes/v$V.md"; exit 1; }
git rev-parse v$V >/dev/null 2>&1 && { echo "El tag v$V ya existe"; exit 1; }
[ -z "$(git status --porcelain -uall | grep -v 'release-notes/v'$V'.md\|build.gradle')" ] || { echo "Hay cambios sin commit; haz commit antes:"; git status -s; exit 1; }
CODE=$(grep -o 'versionCode [0-9]*' $G | grep -o '[0-9]*'); NUEVO=$((CODE+1))
sed -i "s/versionCode $CODE/versionCode $NUEVO/; s/versionName \"[0-9.]*\"/versionName \"$V\"/" $G
grep -q "versionName \"$V\"" $G || { echo "No pude actualizar build.gradle"; exit 1; }
git add $G release-notes/v$V.md && git commit -m "release: v$V" && git push && git tag v$V && git push origin v$V && echo "LISTO v$V (versionCode $NUEVO). Revisa GitHub Actions y Releases."
