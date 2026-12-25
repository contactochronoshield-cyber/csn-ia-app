#!/data/data/com.termux/files/usr/bin/bash
# Publica la siguiente versión SOLO si hay cambios nuevos desde el último tag.
cd ~/csn-ia-app || exit 1
G=android/app/build.gradle
[ -z "$(git status --porcelain)" ] || { echo "Hay cambios sin commit; haz commit primero:"; git status -s; exit 1; }
V=$(git tag -l 'v*' | sed 's/^v//' | sort -V | tail -1)
CAMBIOS=$(git log --pretty='- %s' v$V..HEAD | grep -v '^- release:')
[ -n "$CAMBIOS" ] || { echo "No hay cambios nuevos desde v$V. No publico nada."; exit 1; }
N=$(echo $V | awk -F. '{print $1"."$2"."$3+1}')
CODE=$(grep -o 'versionCode [0-9]*' $G | grep -o '[0-9]*'); NUEVO=$((CODE+1))
printf '# CSN IA v%s\n\n## Novedades\n%s\n\n## Verificación\nTodo funciona sin internet. Revisa el SHA256 de SHA256SUMS antes de instalar.\n' "$N" "$CAMBIOS" > release-notes/v$N.md
cat release-notes/v$N.md
sed -i "s/versionCode $CODE/versionCode $NUEVO/; s/versionName \"[0-9.]*\"/versionName \"$N\"/" $G
grep -q "versionName \"$N\"" $G || { echo "No pude actualizar build.gradle"; exit 1; }
git add $G release-notes/v$N.md && git commit -qm "release: v$N" || exit 1
git push || { echo "Falló el push; no creo el tag"; exit 1; }
git tag v$N && git push origin v$N && echo "LISTO v$N (versionCode $NUEVO). Revisa GitHub Actions y Releases."
