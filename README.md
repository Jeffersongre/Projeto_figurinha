# Sticker Maker

Aplicação web completa para criar figurinhas de WhatsApp com recorte profissional, remoção automática de fundo por IA e exportação transparente sem borda branca.

## Stack

- Frontend: Next.js, React, TypeScript e Tailwind CSS
- Backend: FastAPI, rembg e Pillow
- Processamento: exportação PNG transparente e WebP compatível com WhatsApp

## Estrutura

```bash
frontend/
frontend/components/
frontend/utils/
frontend/public/
backend/
backend/app/
```

Os diretórios auxiliares na raiz foram mantidos apenas como placeholders. O código real está concentrado em `frontend/` e `backend/`.

## Requisitos

- Node.js 20+
- Python 3.11+
- pip

## Execução local

### 1. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

O frontend ficará disponível em `http://localhost:3000` e consumirá a API em `http://localhost:8000`.

## Execução com Docker Compose

```bash
docker-compose up --build
```

## Deploy com um único container

```bash
docker build -t sticker-maker .
docker run -p 8000:8000 sticker-maker
```

Nesse modo, o `Dockerfile` da raiz gera o frontend estático e o FastAPI entrega tanto a API quanto a interface web em `http://localhost:8000`.

## Funcionalidades

- Upload de JPG, PNG, WebP e
- Conversão client-side de HEIC para PNG quando necessário
- Remoção de fundo com `rembg`
- Preservação do canal alpha
- Ajuste manual de escala e posição no canvas `512x512`
- Prévia antes do download
- Exportação em PNG e WebP
- Tratamento de erros e feedback visual de progresso

## API

### `POST /api/process`

Recebe a imagem original e devolve a imagem já com o fundo removido em base64.

### `POST /api/export`

Recebe `imageId`, `scale`, `offsetX`, `offsetY` e `format`, e devolve a figurinha final renderizada.

### `GET /api/health`

Healthcheck simples.

## Deploy

- O projeto possui `Dockerfile` na raiz para deploy em container único
- Também possui `frontend/Dockerfile` e `backend/Dockerfile` para deploy separado
- Em produção no container único, o frontend consome a API pela mesma origem
- Para deploy separado, defina `NEXT_PUBLIC_API_URL` com a URL pública do backend
