# DIO Auth — Tela de Login com Validação em TypeScript

Aplicação front-end em **React**, **TypeScript**, **React Hook Form** e **Axios** construída para o desafio **"Implementando Uma Tela de Login Com Validação Usando TypeScript"** da DIO, tendo como referência base o repositório oficial [`digitalinnovationone/trilha-react-desafio-4`](https://github.com/digitalinnovationone/trilha-react-desafio-4).

---

## Principais funcionalidades

- **Tipagem estrita sem `any`**: interfaces e uniões discriminadas dedicadas para formulários, perfil do usuário, sessão autenticada, erros da API e códigos de erro (`src/types/auth.ts`).
- **Validação acessível com React Hook Form (`mode: 'onBlur'`)**:
  - Validação de e-mail obrigatório e formato válido.
  - Validação de senha obrigatória, tamanho mínimo, complexidade no cadastro e confirmação de senha.
  - Indicador visual e textual de força da senha no cadastro.
  - Botão de mostrar/ocultar senha com `aria-label` e `aria-pressed`.
  - Mensagens de erro vinculadas via `aria-invalid`, `aria-describedby` e `role="alert"`.
- **Fluxo completo de autenticação**:
  - Tela de **Login** (foco principal) com botão rápido **"Preencher conta de teste"**.
  - Alternância fluida para **Criar conta** (`RegisterForm`) e painel autenticado (`HomeDashboard`).
  - Persistência opcional de sessão em `localStorage` com validação de expiração e limpeza no logout.
- **Camada HTTP reutilizável (`Axios`) + normalização de erros (`AuthApiError`)**:
  - Tratamento explícito de **401** (credenciais inválidas), **409** (e-mail já cadastrado), **400/422** (validação), **5xx** e **indisponibilidade de rede**.
  - Botões de envio desabilitados durante `isSubmitting` com `aria-busy`.
- **UX, acessibilidade e tema escuro DIO**:
  - Paleta inspirada na DIO (`#1E192C`, `#151515`, `#262038`, `#E4105D`, `#23DD7A`).
  - Layout responsivo em 2 colunas no desktop e empilhado no mobile.
  - Foco visível (`:focus-visible`), link de atalho para conteúdo principal e suporte a `prefers-reduced-motion`.

---

## Arquitetura do projeto

```text
.
├── .env.example
├── index.html
├── metadata.json
├── package.json
├── README.md
├── tsconfig.json
├── vite.config.ts
└── src
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── components
    │   ├── AuthCard.tsx
    │   ├── BrandHero.tsx
    │   ├── FeedbackBanner.tsx
    │   ├── Header.tsx
    │   ├── HomeDashboard.tsx
    │   ├── LoginForm.tsx
    │   └── RegisterForm.tsx
    ├── hooks
    │   └── useAuth.ts
    ├── services
    │   └── api.ts
    ├── types
    │   └── auth.ts
    └── utils
        └── validation.ts
```

---

## Variáveis de ambiente

Crie um arquivo `.env` na raiz a partir do `.env.example`:

```env
VITE_API_BASE_URL="http://localhost:8001"
VITE_USE_MOCK_API="true"
```

### API real vs. modo mock local

- **Modo mock (`VITE_USE_MOCK_API="true"`, padrão)**: simula latência realista de rede (`650ms`–`950ms`), mantém usuários criados em `localStorage` e permite testar todos os cenários de erro sem precisar subir um backend.
- **Modo API real (`VITE_USE_MOCK_API="false"`)**: envia requisições reais via `axios.create` para `POST /auth/login` e `POST /auth/register` no endereço definido em `VITE_API_BASE_URL`. Caso o servidor esteja fora do ar, o erro de rede é normalizado como `NETWORK_ERROR` e exibido ao usuário sem fallback silencioso.

---

## Credenciais e cenários de teste rápido (modo mock)

| Cenário | E-mail | Senha | Resultado esperado |
| :--- | :--- | :--- | :--- |
| Login com sucesso (conta demo) | `dev.react@dio.me` | `Dio@2026` | Autentica e redireciona para o `HomeDashboard` |
| Credenciais inválidas (HTTP 401) | `dev.react@dio.me` | `SenhaErrada1` | Exibe alerta de credenciais inválidas e foca a senha |
| E-mail duplicado no cadastro (HTTP 409) | `existing@dio.me` (ou `dev.react@dio.me`) | `Teste123` | Exibe alerta de conflito e marca erro no campo de e-mail |
| Indisponibilidade de rede | `offline@dio.me` | `Dio@2026` | Exibe alerta de conexão indisponível (`NETWORK_ERROR`) |

---

## Como executar localmente

### 1. Instalar dependências

```bash
npm install
```

### 2. Iniciar servidor de desenvolvimento

```bash
npm run dev
```

### 3. Verificar tipagem TypeScript

```bash
npm run lint
```

### 4. Gerar build de produção

```bash
npm run build
```

---

## Comandos Git úteis para publicar no GitHub

```bash
git init
git add .
git commit -m "feat: implementa tela de login com validacao em TypeScript e React Hook Form"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/trilha-react-desafio-4.git
git push -u origin main
```

---

## Referência

- Desafio original da DIO: [https://github.com/digitalinnovationone/trilha-react-desafio-4](https://github.com/digitalinnovationone/trilha-react-desafio-4)
