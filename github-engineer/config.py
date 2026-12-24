import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

APP_ID = os.getenv("GITHUB_APP_ID", "")
PRIVATE_KEY_PATH = os.getenv("GITHUB_PRIVATE_KEY_PATH", "")
WEBHOOK_SECRET = os.getenv("GITHUB_WEBHOOK_SECRET", "")
CHAT_URL = os.getenv(
    "CSN_CHAT_URL", "http://127.0.0.1:8085/chat"
)
NETWORK_PATH = Path(os.getenv(
    "CSN_NETWORK_BRAIN_PATH",
    str(BASE_DIR.parent / "backend-pro")
)).resolve()
MAX_DIFF_CHARS = int(os.getenv("MAX_DIFF_CHARS", "18000"))

