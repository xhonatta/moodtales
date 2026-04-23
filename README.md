# MoodTales

Aplicação web para criação de histórias interativas usando inteligência artificial.

## Integrantes

| Nome | Matrícula |
|---|---|
| Jhonatta de Freitas Guimarães | 2415050049 |

## Descrição

O MoodTales é um sistema onde o usuário escolhe um gênero (aventura, terror, romance, etc), descreve um personagem e um cenário, e a IA cria uma história interativa. O usuário pode continuar a história mandando mensagens ou usando sugestões rápidas. No final, dá pra exportar a história em .txt.

## Tecnologias

- Python + FastAPI (backend)
- Angular (frontend)
- Ollama + LLaMA 3 (modelo de linguagem)

## Como rodar

### Requisitos
- Python 3.11+
- Node.js 18+
- Angular CLI (`npm install -g @angular/cli`)
- Ollama instalado com o modelo llama3 (`ollama pull llama3`)

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
ng serve
```

Acesse: http://localhost:4200
