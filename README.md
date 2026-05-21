# Guia de Onboarding

## Stack Técnico

### Frontend
- React ^19.0.0
- Vite ^6.2.0
- @vitejs/plugin-react ^5.0.4
- Tailwind CSS ^4.1.14 + @tailwindcss/vite ^4.1.14
- lucide-react ^0.546.0
- clsx ^2.1.1
- motion ^12.23.24
- react-helmet-async ^3.0.0
- react-router-dom ^7.14.0

### Backend
- Node.js (runtime)
- Express ^4.21.2
- mysql2 ^3.20.0
- jsonwebtoken ^9.0.3
- multer ^2.1.1
- cloudinary ^2.9.0
- nodemailer ^8.0.5
- dotenv ^17.2.3
- cors ^2.8.6

### Desenvolvimento / Tipagem
- TypeScript ~5.8.2
- tsx ^4.21.0
- autoprefixer ^10.4.21
- @types/express ^4.17.21
- @types/node ^22.14.0
- @types/react ^19.2.14
- @types/react-dom ^19.2.3

## Scripts de build e deploy
```bash
npm run dev          # vite --port=3000 --host=0.0.0.0
npm run build        # vite build
npm run preview      # vite preview
npm run hostinger-build # npm run build (para hospedagem compartilhada)
npm start            # node server/server.js
npm run migrate      # node server/migrate.js
```

## Infraestrutura
- MySQL (esquema definido em `database_schema.sql`)
- Variáveis de ambiente em `.env` (ex.: `GEMINI_API_KEY`, credenciais DB)
- Deploy estático (assets em `dist/`) + servidor Express para APIs

## De desenvolvimento à produção

### 1. Preparação do ambiente
1. **Clonar o repositório**
   ```bash
   git clone https://github.com/dibritto/pimentas.git
   cd pimentas
   ```
2. **Instalar dependências**
   ```bash
   npm install
   ```
3. **Criar o arquivo `.env`** a partir do exemplo `.env.example` e preencher as variáveis necessárias (DB, Cloudinary, JWT secret, etc.).

### 2. Desenvolvimento local
- Inicie o frontend e o backend simultaneamente (em duas terminais):
  ```bash
  npm run dev          # roda Vite (frontend)
  npm start            # roda Express (API)
  ```
- Acesse a aplicação em `http://localhost:3000`.
- Utilize ferramentas de lint, testes unitários e hot‑reload para iterar.

### 3. Testes e Migrações
- **Testes** (se houver): execute `npm test` ou o script configurado.
- **Migrações do banco**
  ```bash
  npm run migrate
  ```
  Garantindo que o esquema está atualizado.

### 4. Build para produção
- Gere os arquivos estáticos otimizados:
  ```bash
  npm run build
  ```
  O diretório `dist/` conterá o bundle JavaScript, CSS e assets.

### 5. Configuração do servidor Express para produção
1. No **server/server.js**, certifique‑se de servir a pasta `dist`:
   ```javascript
   const express = require('express');
   const path = require('path');
   const app = express();

   // ... middleware, rotas da API

   // Servir frontend estático
   app.use(express.static(path.join(__dirname, '..', 'dist')));
   app.get('*', (req, res) => {
     res.sendFile(path.resolve(__dirname, '..', 'dist', 'index.html'));
   });
   ```
2. Defina a porta de produção via variável `PORT` no `.env` ou padrão `3000`.

### 6. Deploy
#### Opção A – Hostinger (ou servidor compartilhado)
- **Upload** do diretório `dist/` e da pasta `server/` para o servidor.
- **Instalar dependências no servidor**:
  ```bash
  npm ci --production
  ```
- **Iniciar o processo** (usando PM2 ou outro gerenciador):
  ```bash
  npm start   # ou pm2 start server/server.js --name neuropsico-alerta
  ```
- Garantir que as variáveis de ambiente estejam configuradas no painel de controle.

#### Opção B – Docker (caso queira containerizar)
- Criar `Dockerfile`:
  ```Dockerfile
  FROM node:20-alpine AS builder
  WORKDIR /app
  COPY package*.json ./
  RUN npm ci
  COPY . .
  RUN npm run build

  FROM node:20-alpine
  WORKDIR /app
  COPY --from=builder /app/dist ./dist
  COPY --from=builder /app/server ./server
  COPY package*.json ./
  RUN npm ci --production
  CMD ["node", "server/server.js"]
  ```
- Build e rodar:
  ```bash
  docker build -t neuropsico-alerta .
  docker run -d -p 3000:3000 --env-file .env neuropsico-alerta
  ```

### 7. Pós‑deploy
- Verifique logs (`pm2 logs` ou `docker logs`).
- Teste rotas da API e o carregamento da UI.
- Monitore a base de dados e configure backups.

> **⚠️ Observação:** Todo o conteúdo da plataforma deve ser tratado exclusivamente em português brasileiro (PT‑BR).

![GHBanner](https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6)

## Stack Técnico

### Frontend
- React ^19.0.0
- Vite ^6.2.0
- @vitejs/plugin-react ^5.0.4
- Tailwind CSS ^4.1.14 + @tailwindcss/vite ^4.1.14
- lucide-react ^0.546.0
- clsx ^2.1.1
- motion ^12.23.24
- react-helmet-async ^3.0.0
- react-router-dom ^7.14.0

### Backend
- Node.js (runtime)
- Express ^4.21.2
- mysql2 ^3.20.0
- jsonwebtoken ^9.0.3
- multer ^2.1.1
- cloudinary ^2.9.0
- nodemailer ^8.0.5
- dotenv ^17.2.3
- cors ^2.8.6

### Desenvolvimento / Tipagem
- TypeScript ~5.8.2
- tsx ^4.21.0
- autoprefixer ^10.4.21
- @types/express ^4.17.21
- @types/node ^22.14.0
- @types/react ^19.2.14
- @types/react-dom ^19.2.3

## Scripts de build e deploy
```bash
npm run dev          # vite --port=3000 --host=0.0.0.0
npm run build        # vite build
npm run preview      # vite preview
npm run hostinger-build # npm run build (para hospedagem compartilhada)
npm start            # node server/server.js
npm run migrate      # node server/migrate.js
```

## Infraestrutura
- MySQL (esquema definido em `database_schema.sql`)
- Variáveis de ambiente em `.env` (ex.: `GEMINI_API_KEY`, credenciais DB)
- Deploy estático (assets em `dist/`) + servidor Express para APIs

## Instruções de uso
1. Copie fielmente as dependências (exatas versões) para o `package.json` do novo projeto.
2. Mantenha a estrutura de pastas (`src`, `public`, `server`, `vite.config.ts`).
3. Preserve scripts, alias (`@` → root) e variáveis de ambiente.
4. Execute `npm install` → `npm run dev` para desenvolvimento ou `npm run hostinger-build` + `npm start` para produção.

> **⚠️ Observação:** Todo o conteúdo da plataforma deve ser tratado exclusivamente em português brasileiro (PT‑BR).
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/25b1aa59-f7c4-4a80-93bb-f2f4c24cef9b

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
