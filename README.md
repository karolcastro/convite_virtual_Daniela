# Convite Virtual Interativo — 15 Anos

Aplicação web mobile-first de convite interativo de luxo em **React + TypeScript + Tailwind CSS v4**, com animação de abertura de envelope em 4 estágios, partículas de glitter dourado em HTML5 Canvas, contagem regressiva em tempo real, galeria de fotos com lightbox, lista de presentes com cópia rápida de Pix e **confirmação de presença (RSVP) integrada diretamente a uma planilha privada no Google Sheets** via função Serverless no Vercel.

---

## Principais Funcionalidades

- **Capa interativa com envelope realista:** ao tocar no selo de cera, a cartinha emerge de dentro do envelope, amplia com virada de página e dispara um rastro de glitter dourado em Canvas (`prefers-reduced-motion` respeitado).
- **Experiência completa do evento:** contagem regressiva ao vivo (`Dias : Horas : Min : Seg`), localização com abertura direta no Google Maps, galeria "Momentos" com ampliação em tela cheia, guia visual de Dress Code e contato rápido da organização.
- **Lista de presentes & Pix:** modal interativo com botão de cópia de chave Pix em um toque e sugestões organizadas por categoria.
- **Confirmação de presença (RSVP) resiliente:**
  - Campos dinâmicos para o nome de cada acompanhante selecionado.
  - Validação no cliente e no servidor, trava contra confirmação duplicada pelo mesmo telefone e sanitização contra injeção de fórmulas na planilha.
  - **Reconexão automática (até 3 tentativas)** com recuperação idempotente caso a rede móvel oscile no momento do envio.
  - Timeout estendido no Vercel (`maxDuration: 30s`) para suportar cold starts do Google Apps Script.

---

## Arquitetura

```text
Navegador (React SPA)
   │  POST /api/confirmar-presenca (JSON + retry automático)
   ▼
API Serverless (Vercel: api/confirmar-presenca.ts | Local: server.ts)
   │  • Rate limit por IP
   │  • Validação de payload + sanitização de células
   │  • Allowlist estrita de hosts HTTPS do Google (anti-SSRF)
   │  • Tratamento manual de redirecionamento 302 (POST → GET)
   ▼
Google Apps Script (Web App — escrita direta via doPost)
   ▼
Planilha Privada no Google Drive (Restrita ao proprietário)
```

---

## Estrutura do Projeto

```text
├── api/
│   └── confirmar-presenca.ts   # Função Serverless (Vercel) integrada ao Google Sheets
├── src/
│   ├── assets/images/          # Imagens, texturas e galeria do convite
│   ├── App.tsx                 # Aplicação principal, seções, animações e modais
│   ├── index.css               # Tokens de tema, tipografia editorial e animações CSS
│   └── main.tsx                # Ponto de entrada React
├── server.ts                   # Servidor Express + Vite middleware para desenvolvimento local
├── vercel.json                 # Configuração de build, rewrites e maxDuration no Vercel
└── .env.example                # Modelo de variáveis de ambiente (sem segredos)
```

---

## Stack Tecnológica

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Motion (`motion/react`), Lucide Icons, HTML5 Canvas
- **Backend / Serverless:** Express (ambiente local) e Vercel Serverless Functions (`api/confirmar-presenca.ts`)
- **Persistência:** Google Sheets via Google Apps Script (`doPost`)

---

## Como Rodar Localmente

1. **Instale as dependências:**
   ```bash
   npm install --legacy-peer-deps
   ```
2. **Crie seu arquivo `.env` a partir do modelo:**
   ```bash
   cp .env.example .env
   ```
   Preencha `GOOGLE_SHEETS_WEBHOOK_URL` com a URL `/exec` do Apps Script da sua planilha.
3. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
   Acesse `http://localhost:3000`.

### Scripts Disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Sobe o servidor Express + Vite em modo desenvolvimento na porta `3000` |
| `npm run build` | Gera o bundle de produção em `dist/` |
| `npm run lint` | Verifica tipagem TypeScript em todo o projeto (`tsc --noEmit`) |

---

## Deploy no Vercel

1. Conecte o repositório no [Vercel](https://vercel.com).
2. Em **Settings → Environment Variables**, adicione `GOOGLE_SHEETS_WEBHOOK_URL` com a URL `/exec` da implantação ativa do Apps Script (**Executar como: Eu** e **Quem pode acessar: Qualquer pessoa**).
3. Publique o projeto (ou clique em **Deployments → Redeploy** após atualizar a variável).
