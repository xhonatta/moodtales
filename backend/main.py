from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import httpx
import json

app = FastAPI(title="MoodTales API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

OLLAMA_URL = "http://localhost:11434/api/chat"
OLLAMA_MODEL = "llama3"

class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]
    genre: str = "aventura"
    character: str = ""
    scenario: str = ""

class ChatResponse(BaseModel):
    response: str

SYSTEM_PROMPT = """Você é um contador de histórias criativo e imaginativo chamado MoodTales.
Sua função é criar e expandir histórias interativas e envolventes com o usuário.

Regras:
- Escreva sempre em português brasileiro
- Mantenha a continuidade e coerência da história
- Use descrições vívidas e emocionantes
- Termine cada resposta em um ponto que convide o usuário a interagir
- Adapte o tom ao gênero escolhido
- Seja criativo e surpreendente, mas mantenha a história coesa
- Respostas com no máximo 3 parágrafos por vez
- Nunca quebre o personagem ou saia da narrativa

Gêneros e seus tons:
- aventura: emocionante, ação, descobertas
- terror: sombrio, suspense, medo
- romance: emocional, lírico, apaixonado
- mistério: intrigante, enigmático, cheio de pistas
- comédia: leve, divertido, com humor
- fantasia: épico, mágico, grandioso"""

@app.get("/")
def read_root():
    return {"message": "MoodTales API rodando!", "status": "ok"}

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    system = SYSTEM_PROMPT
    if request.character:
        system += f"\n\nPersonagem principal: {request.character}"
    if request.scenario:
        system += f"\nCenário: {request.scenario}"
    system += f"\nGênero da história: {request.genre}"

    ollama_messages = [{"role": "system", "content": system}]
    for msg in request.messages:
        ollama_messages.append({"role": msg.role, "content": msg.content})

    payload = {
        "model": OLLAMA_MODEL,
        "messages": ollama_messages,
        "stream": False
    }

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(OLLAMA_URL, json=payload)
            response.raise_for_status()
            data = response.json()
            content = data["message"]["content"]
            return ChatResponse(response=content)
    except httpx.ConnectError:
        raise HTTPException(
            status_code=503,
            detail="Não foi possível conectar ao Ollama. Verifique se ele está rodando."
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/genres")
def get_genres():
    return {
        "genres": [
            {"id": "aventura", "label": "Aventura", "emoji": "⚔️"},
            {"id": "terror", "label": "Terror", "emoji": "👻"},
            {"id": "romance", "label": "Romance", "emoji": "💕"},
            {"id": "misterio", "label": "Mistério", "emoji": "🔍"},
            {"id": "comedia", "label": "Comédia", "emoji": "😂"},
            {"id": "fantasia", "label": "Fantasia", "emoji": "🧙"},
        ]
    }

@app.get("/health")
def health():
    return {"status": "healthy"}
