#!/usr/bin/env python3
"""Convierte un libro/manual (.txt .md .pdf) en trozos para la biblioteca de CSN IA.
Uso: python3 agregar_libro.py LIBRO.pdf "Título" slug [--repo URL] [--lic "CC BY 4.0"]
Genera: android/app/src/main/assets/libros/libro-<slug>.js  (carga offline en el WebView)
Solo stdlib. Para PDF necesita pdftotext (pkg install poppler)."""
import sys, re, json, subprocess, pathlib, argparse

ap = argparse.ArgumentParser()
ap.add_argument("archivo"); ap.add_argument("titulo"); ap.add_argument("slug")
ap.add_argument("--repo", default=""); ap.add_argument("--lic", default="")
ap.add_argument("--max", type=int, default=700)   # palabras aprox. por trozo
a = ap.parse_args()

p = pathlib.Path(a.archivo)
if p.suffix.lower() == ".pdf":
    txt = subprocess.run(["pdftotext", "-layout", str(p), "-"], capture_output=True, text=True).stdout
else:
    txt = p.read_text(encoding="utf-8", errors="ignore")
txt = re.sub(r"-\n(\w)", r"\1", txt)           # palabras cortadas por guion
txt = re.sub(r"[ \t]+", " ", txt)
parrafos = [x.strip().replace("\n", " ") for x in re.split(r"\n\s*\n", txt) if len(x.strip()) > 40]

trozos, buf, n = [], [], 0
for par in parrafos:
    w = len(par.split())
    if n + w > a.max and buf:
        trozos.append(" ".join(buf)); buf, n = [], 0
    buf.append(par); n += w
if buf: trozos.append(" ".join(buf))

stop = set("de la que el en y a los se del las un por con no una su para es al lo como más pero sus le ya o este sí porque esta entre cuando muy sin sobre también me hasta hay donde quien desde todo nos durante todos uno les ni contra otros ese eso ante ellos e esto mí antes algunos qué unos yo otro otras otra él tanto esa estos mucho quienes nada muchos cual poco ella estar estas algunas algo nosotros the of and to in is that for it as with on are be this by or from".split())
def kw(t):
    c = {}
    for w in re.findall(r"[a-záéíóúñü0-9]{4,}", t.lower()):
        if w not in stop: c[w] = c.get(w, 0) + 1
    return [w for w, _ in sorted(c.items(), key=lambda x: -x[1])[:25]]

datos = [{"id": f"{a.slug}-{i+1}", "libro": a.titulo, "lic": a.lic, "repo": a.repo,
          "texto": t, "kw": kw(t)} for i, t in enumerate(trozos)]
out = pathlib.Path("android/app/src/main/assets/libros"); out.mkdir(parents=True, exist_ok=True)
f = out / f"libro-{a.slug}.js"
f.write_text("window.CSN_LIBROS=(window.CSN_LIBROS||[]).concat(" + json.dumps(datos, ensure_ascii=False) + ");\n", encoding="utf-8")
archivos = sorted(x.name for x in out.glob("libro-*.js"))
idx = out.parent / "libros-indice.js"
idx.write_text("(function(){var L=" + json.dumps(archivos) + ";L.forEach(function(f){document.write('<script src=\"libros/'+f+'\"><\\/script>')})})();\n", encoding="utf-8")
print(f"OK {len(datos)} trozos -> {f}  (indice: {len(archivos)} libros)")
