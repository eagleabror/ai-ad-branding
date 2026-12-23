# ai-ad-branding

AI avatar bilan video yaratish uchun veb-studiya (o'zbek tilida). Tahlil va reja: [docs/TEXNIK-TAHLIL.md](docs/TEXNIK-TAHLIL.md).

- `apps/web` — React + TypeScript (Vite)
- `apps/api` — Node.js + Express + MongoDB
- `packages/shared` — umumiy tiplar, tariflar, validatsiya

## Ishga tushirish
Node.js 22+ va Docker kerak.

```bash
npm ci
docker compose up -d
cp apps/api/.env.example apps/api/.env
npm run dev:api    # 1-terminal
npm run dev:web    # 2-terminal: http://localhost:5173
```

Admin: avval saytda hisob oching, keyin `npm run create-admin -w @app/api -- 901234567`.

## Tekshirish
```bash
npm run typecheck
npm test           # ishlab turgan MongoDB kerak
npm run build
```

## Production
`npm run build`, so'ng `NODE_ENV=production`, `MONGODB_URI`, `WEB_ORIGINS`, `WEB_DIST=../web/dist` bilan `npm run start -w @app/api`.
Production'da cookie faqat HTTPS orqali ishlaydi. Proksi ortida `TRUST_PROXY` ni to'g'ri qo'ying.

### Cloudflare
Sayt va API bitta Worker'da ishlaydi (`apps/web/cloudflare.config.ts`). Express ilovasi Durable Object ichida, MongoDB esa tashqarida (masalan, Atlas) turadi.

`main` ga har bir push Cloudflare Workers Builds orqali avtomatik joylanadi (joylash buyrug'i: `npm run deploy -w @app/web -- --force`; panelda kod yoki sozlama emas, faqat Secret o'zgartiriladi).

`MONGODB_URI` ni Cloudflare panelida Worker sozlamalariga Secret sifatida qo'shing; kodga yoki repoga yozmang.
