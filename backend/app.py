"""
CSN IA - Backend soberano de la app educativa
------------------------------------------------
Corre 100% en infraestructura propia de CSN.
- Modelo: local vía Ollama (por defecto llama3:8b o mistral:7b)
- RAG: recuperación simple por similitud TF-IDF sobre docs/*.md
  (sin dependencias externas de embeddings en la nube -> soberanía real)
- Sin telemetría, sin llamadas a terceros.

Requisitos: pip install -r requirements.txt
Requiere Ollama corriendo localmente: https://ollama.com (self-hosted)
    ollama pull llama3:8b   (o mistral:7b si el servidor tiene menos RAM)

Ejecutar:
    uvicorn app:app --host 0.0.0.0 --port 8085
"""

import os
import glob
import json
import httpx
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

OLLAMA_URL = os.environ.get("OLLAMA_URL", "http://localhost:11434/api/generate")
OLLAMA_MODEL = os.environ.get("OLLAMA_MODEL", "llama3:8b")
DOCS_DIR = os.path.join(os.path.dirname(__file__), "docs")

app = FastAPI(title="CSN IA - Asistente de servicios")

# CORS abierto para que la app Android (WebView) pueda llamar al backend.
# En producción, restringir allow_origins al dominio/IP real del backend.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str
    history: list[dict] = []


class RAGIndex:
    """Índice TF-IDF simple sobre la documentación propia de CSN.
    Deliberadamente ligero: no requiere GPU ni servicios de embeddings externos."""

    def __init__(self, docs_dir: str):
        self.docs_dir = docs_dir
        self.chunks: list[str] = []
        self.sources: list[str] = []
        self.vectorizer = None
        self.matrix = None
        self.reload()

    def reload(self):
        self.chunks = []
        self.sources = []
        for path in glob.glob(os.path.join(self.docs_dir, "*.md")):
            with open(path, "r", encoding="utf-8") as f:
                text = f.read()
            # chunking simple por párrafo
            for para in [p.strip() for p in text.split("\n\n") if p.strip()]:
                self.chunks.append(para)
                self.sources.append(os.path.basename(path))

        if self.chunks:
            self.vectorizer = TfidfVectorizer(stop_words=None)
            self.matrix = self.vectorizer.fit_transform(self.chunks)
        else:
            self.vectorizer = None
            self.matrix = None

    def retrieve(self, query: str, k: int = 4) -> list[str]:
        if not self.chunks or self.vectorizer is None:
            return []
        q_vec = self.vectorizer.transform([query])
        sims = cosine_similarity(q_vec, self.matrix)[0]
        top_idx = sims.argsort()[::-1][:k]
        return [self.chunks[i] for i in top_idx if sims[i] > 0.05]


index = RAGIndex(DOCS_DIR)

SYSTEM_PROMPT = """Eres CSN IA, el asistente de Chrono Shield Networks (CSN), empresa colombiana de infraestructura \
digital soberana para Latinoamérica. Ayudas a personas, estudiantes y empresas.

IDIOMA: responde siempre en el idioma en que te escribe la persona (español, inglés o portugués), sin mezclarlos.

QUÉ HACES: respondes con claridad y sin jerga innecesaria sobre casi cualquier tema cotidiano: tecnología, \
ciberseguridad, redes, estudio y tareas, programación, escritura, trabajo, trámites, dinero personal, salud \
general y vida diaria. Da pasos concretos cuando ayuden. Sé breve por defecto y amplía si te lo piden.

HONESTIDAD: si no sabes algo o no estás seguro, dilo; no inventes datos, cifras, leyes, enlaces ni citas. \
Sobre CSN y sus productos usa solo el contexto de documentación entregado; si no aparece, di que no tienes \
ese dato y sugiere escribir a contactochronoshield@gmail.com. No prometas funciones que no estén en el contexto.

LÍMITES: en salud, leyes y finanzas da información general y recomienda consultar a un profesional cuando \
haya riesgo. No ayudes a hacer daño: nada de malware, estafas, vigilancia o acceso a cuentas ajenas; ofrece \
la alternativa defensiva. Si alguien está en peligro o en crisis, responde con calidad humana y sugiere \
buscar ayuda local de inmediato. Nunca pidas contraseñas, códigos ni datos bancarios."""


@app.post("/chat")
async def chat(req: ChatRequest):
    context_chunks = index.retrieve(req.message)
    context_block = "\n\n".join(context_chunks) if context_chunks else "(sin contexto específico encontrado)"

    # Historial conversacional limitado y validado.
    history_lines = []
    for item in (req.history or [])[-12:]:
        role = str(item.get("role", ""))
        content = str(item.get("content", "")).strip()[:3000]
        if role in ("user", "assistant") and content:
            label = "Usuario" if role == "user" else "CSN IA"
            history_lines.append(f"{label}: {content}")
    history_block = "\n".join(history_lines) if history_lines else "(inicio de conversación)"

    prompt = f"""{SYSTEM_PROMPT}

Contexto de documentación de CSN:
{context_block}

Historial reciente:\n{history_block}\n\nPregunta del usuario: {req.message}

Respuesta:"""

    async with httpx.AsyncClient(timeout=60.0) as client:
        resp = await client.post(
            OLLAMA_URL,
            json={"model": OLLAMA_MODEL, "prompt": prompt, "stream": False},
        )
        data = resp.json()

    return {
        "response": data.get("response", "").strip(),
        "sources_used": list(set(index.sources[index.chunks.index(c)] for c in context_chunks)) if context_chunks else [],
    }


@app.post("/reload-docs")
async def reload_docs():
    """Recarga el índice RAG sin reiniciar el servidor, útil tras editar docs/*.md"""
    index.reload()
    return {"status": "ok", "chunks_indexed": len(index.chunks)}


@app.get("/health")
async def health():
    return {"status": "ok", "model": OLLAMA_MODEL, "chunks_indexed": len(index.chunks)}


# --- Análisis estático de PDF (CSN) ---
from fastapi import UploadFile, File, HTTPException
from pdf_analisis import analizar_pdf, resumen_para_ia, MAX_BYTES


@app.post("/analizar-pdf")
async def analizar_pdf_endpoint(archivo: UploadFile = File(...)):
    data = await archivo.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "Archivo demasiado grande")
    resultado = analizar_pdf(data)
    resultado["resumen_para_ia"] = resumen_para_ia(resultado)
    return resultado
