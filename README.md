# Marlon Gomes Rodrigues — Site Imobiliário Institucional & Vitrine

Site institucional de alto padrão, vitrine dinâmica de empreendimentos, gerador de Landing Pages e captação de leads para **Marlon Gomes Rodrigues** (`@marlongomesrodrigues.corretor` — Indaiatuba/SP).

## Acesso Administrativo
- **Rota:** `/admin/login` (acessível também pelo link discreto **PAINEL ADMIN** no rodapé central).
- **Credenciais iniciais provisórias:** `admin@x.com` / `admin4321` (alteração de senha recomendada no primeiro acesso, protegida com hash `scrypt` no servidor).
- **Login alternativo Firebase Auth:** Suporte a Google Sign-In para sincronização direta com as regras do Cloud Firestore.

## Estrutura do Projeto
- `server.ts` — Servidor Express + Vite (porta `3000`) com autenticação `scrypt`/HMAC, verificação Firebase ID Token, upload via `@vercel/blob` (ou `/uploads` seguro em preview), `/sitemap.xml`, `/robots.txt` e APIs administrativas.
- `src/components/public/` — Site público completo (`HomePage`, `ShowcasePage`, `PropertyDetailPage`, `LandingPageView` com 6 templates, `LeadForm` com LGPD, `SiteHeader`, `SiteFooter`).
- `src/components/admin/` — Painel interno completo (`AdminPanel`, `DevelopmentsManager`, `LandingPagesManager`, `LeadsManager`, `SiteContentEditor`, `SocialAndGoogleManager`, `ReportsDashboard`).
- `firebase-blueprint.json`, `firestore.rules`, `firestore.indexes.json` — Esquema, índices e regras de segurança auditadas no Cloud Firestore.
- `WEB_DESIGNER_SKILLS.md` — Padrão permanente de design e efeitos visuais.

## Variáveis de Ambiente
Consulte `.env.example`:
- `APP_URL`: URL pública do site (para canonical, OpenGraph e `sitemap.xml`).
- `ADMIN_EMAIL` / `ADMIN_TEMP_PASSWORD` / `ADMIN_SESSION_SECRET`: Credenciais e chave de sessão no servidor.
- `BLOB_READ_WRITE_TOKEN`: Token do Vercel Blob para armazenamento de imagens, plantas e vídeos em produção.

## Scripts
- `npm run dev` — Inicia servidor full-stack na porta `3000`.
- `npm run build` — Gera build de produção (`dist/` + `server.js`).
- `npm start` — Executa servidor em modo produção.
- `npm run lint` — Valida tipos TypeScript (`tsc --noEmit`).
