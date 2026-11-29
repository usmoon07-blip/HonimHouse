# 🍕 Honim Pizza — Telegram Mini App + Admin Panel

| Qism | Papka | Manzil |
|---|---|---|
| Backend (Bot + API) | `src/` | http://localhost:4000 |
| Mini App (mijozlar) | `miniapp/` | http://localhost:5173 |
| Admin Panel | `admin/` | http://localhost:5174 |

## Ishga tushirish

```bash
npm run install:all          # paketlarni o'rnatish
npx prisma migrate deploy    # bazada jadvallarni yaratish
npm run db:seed              # 4 ta pizzani qo'shish
npm run dev:all              # hammasini ishga tushirish
ngrok http 5173              # alohida terminalda
```

`ngrok` bergan `https://....ngrok-free.app` manzilini `.env` faylidagi `WEBAPP_URL` ga yozing va backend'ni qayta ishga tushiring.

`.env` namunasi: `.env.example`. Admin paroli: `ADMIN_PASSWORD`.
