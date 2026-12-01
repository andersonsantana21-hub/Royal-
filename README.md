# ROYAL CAR MANAUS — Plataforma Automotiva Profissional

Aplicação web completa e PWA instalável desenvolvida para a **Royal Car Manaus** (`@royalcar092`, Manaus – Amazonas – Brasil), com site público, catálogo dinâmico no Cloud Firestore, simulador de financiamento, área do cliente, painel administrativo em tempo real, integração com WhatsApp e assistente virtual **ROYAL IA** via Google Gemini API no servidor.

---

## 1. Estrutura de Arquivos Principais

- `index.html`: Ponto de entrada HTML com meta tags SEO (`pt-BR`), OpenGraph, Twitter Cards e dados estruturados Schema.org (`AutoDealer`).
- `public/`: `manifest` gerado pelo `vite-plugin-pwa`, ícones PNG (`192x192`, `512x512`, `maskable`, `apple-touch-icon.png`), `icon.svg`, `offline.html`, `robots.txt` e `sitemap.xml`.
- `server.ts`: Servidor Express para desenvolvimento (com Vite middleware) e produção (`npm start`), expondo `/api/chat`, `/api/leads` e `/api/public-config`.
- `api/`: Handlers compatíveis com Vercel Functions (`chat.ts`, `leads.ts`, `public-config.ts`).
- `firestore.rules`, `firestore.indexes.json`, `storage.rules`, `firebase.json`: Regras de segurança, índices compostos e configuração Firebase.
- `src/firebase/`: Inicialização do Firebase SDK (`config.ts`) e tratamento de erros (`errors.ts`).
- `src/services/firestoreService.ts`: Consultas em tempo real e operações CRUD com Firestore e Storage.
- `src/contexts/`: `AuthContext.tsx` (Google + e-mail/senha + verificação admin) e `StoreContext.tsx` (estoque público, configurações, serviços e depoimentos).
- `src/utils/`: Formatadores (`formatters.ts`), simulador Price (`financing.ts`), filtros do estoque (`filters.ts`), validadores (`validators.ts`) e suíte de testes (`logic.test.ts`).
- `src/components/`: Logotipo (`RoyalLogo.tsx`), cartão de veículo (`VehicleCard.tsx`), modal de proposta (`InterestProposalModal.tsx`), assistente IA (`RoyalAssistantWidget.tsx`), botão PWA (`PWAInstallButton.tsx`), WhatsApp flutuante (`WhatsAppFloatingButton.tsx`), fallback seguro de imagem (`SafeImage.tsx`) e `ErrorBoundary.tsx`.
- `src/pages/`: `HomePage`, `InventoryPage`, `VehicleDetailPage`, `AboutPage`, `ServicesPage`, `FinancingPage`, `AccountPage`, `ContactPage`, `PrivacyPage` e `admin/` (`AdminPage`, `AdminDashboardTab`, `AdminVehiclesTab`, `AdminLeadsTab`, `AdminCustomersTab`, `AdminSettingsTab`).

---

## 2. Variáveis de Ambiente

Configure as variáveis privadas no ambiente de servidor (AI Studio Secrets / Vercel Environment Variables) e jamais exponha chaves secretas no frontend:

- `GEMINI_API_KEY`: Chave da API Google Gemini (usada exclusivamente em `/api/chat`).
- `APP_URL`: URL pública da aplicação em produção.
- `WHATSAPP_NUMBER` / `VITE_WHATSAPP_NUMBER`: Número oficial do WhatsApp da loja no formato internacional com DDI e DDD (ex.: `5592999999999`). Também pode ser editado ao vivo no Painel Administrativo > Configurações.
- `VITE_SITE_URL`: URL canônica do site para tags SEO.

A configuração pública do Firebase já está vinculada em `firebase-applet-config.json`.

---

## 3. Configuração no Firebase (Plano Spark)

1. No **Firebase Console** (`Authentication > Sign-in method`), confirme que os provedores **Google** e **E-mail/Senha** estão ativados.
2. Em **Authorized domains**, adicione o domínio de produção (ex.: seu domínio `.vercel.app` ou domínio próprio).
3. Em **Firestore Database**, as regras definidas em `firestore.rules` já protegem dados privados (`leads`, `users`, `customers`, `admins`, `vehicles/{id}/private`) e validam payloads públicos.
4. Em **Storage**, ative o Cloud Storage (Spark) se desejar subir fotos diretamente do dispositivo no painel administrativo (ou utilize URLs diretas/imagens de estúdio no cadastro).
5. O e-mail administrador inicial (`andersonsantana21@gmail.com`) possui permissão administrativa automática após verificação de e-mail; novos administradores podem ser adicionados na coleção `admins/{uid}` com `{ active: true }`.

---

## 4. Instalação e Execução Local

```bash
npm install
npm run dev
```

O servidor será iniciado na porta `3000`.

### Testes Automatizados e Build

```bash
npx tsx --test src/utils/logic.test.ts firestore.rules.test.ts
npm run lint
npm run build
```

---

## 5. Deploy na Vercel e Versionamento no GitHub

1. Envie o repositório para o GitHub (`git init`, `git add .`, `git commit`, `git push`).
2. Importe o repositório na **Vercel**.
3. O arquivo `vercel.json` já configura o roteamento SPA e o runtime das rotas `/api/*`.
4. Cadastre `GEMINI_API_KEY` e `VITE_WHATSAPP_NUMBER` nas **Environment Variables** da Vercel e faça o deploy.

---

## 6. Instalação como Aplicativo (PWA)

- **Android (Chrome/Edge)**: Utilize o botão **"Instalar aplicativo"** no site ou o menu do navegador > *Instalar aplicativo*.
- **iOS (Safari)**: Toque em **Compartilhar** e selecione **Adicionar à Tela de Início**.
