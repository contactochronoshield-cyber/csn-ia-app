#!/data/data/com.termux/files/usr/bin/bash
# Importa el README de cada repo de contactochronoshield-cyber a la biblioteca de la IA (para guiar sobre lo open source)
cd ~/csn-ia-app || exit 1
command -v gh >/dev/null || { echo "gh no está instalado: omito READMEs"; exit 0; }
ORG=contactochronoshield-cyber
TMP=$(mktemp -d)
for R in $(gh repo list $ORG --limit 100 --json name,isFork --jq '.[] | select(.isFork|not) | .name' 2>/dev/null); do
  [ "$R" = "csn-ia-app" ] && continue
  if gh api "repos/$ORG/$R/readme" -H "Accept: application/vnd.github.raw" > "$TMP/$R.md" 2>/dev/null && [ -s "$TMP/$R.md" ]; then
    SLUG="readme-$(echo "$R" | tr 'A-Z' 'a-z' | tr -c 'a-z0-9\n' '-')"
    python3 tools/agregar_libro.py "$TMP/$R.md" "README de $R (código abierto de CSN)" "$SLUG" \
      --repo "https://github.com/$ORG/$R" --lic "Repositorio oficial de CSN" --max 450 | tail -1
  fi
done
rm -rf "$TMP"
