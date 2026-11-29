# Honim House — Telegram Bot + Mini App + Admin Panel

Loyiha 3 qismdan iborat va to'liq **sizning kompyuteringizda (localhost)** ishlaydi:

| Qism | Manzil | Vazifasi |
|---|---|---|
| **Backend (API + Bot)** | `http://localhost:4000` | Baza, buyurtmalar, Telegram bot |
| **Mini App** (mijozlar uchun) | `http://localhost:5173` | Telegram ichida ochiladigan milliy taom — honim do'koni |
| **Admin Panel** | `http://localhost:5174` | Statistika, buyurtmalar, mahsulotlar, stories, izohlar, sozlamalar |

Dizayn logo olingan asl zellige naqshi asosida: krem `#FFFDF4`, kobalt ko'k `#1F3D9C`, qizil `#E1262B`,
zumrad `#0F9D6C`, havorang `#3FB0DE`, sariq `#F5C11B`, oxra `#C77F26`. Naqsh rasmlari: `miniapp/public` va `admin/public`
(`ornament.jpg`, `band*.jpg`, `medallion.png`, `rosette-*.png`).
Mini App va Admin Panel — 3 tilda (o'zbek, rus, ingliz).

## Ish jarayoni
1. Mijoz botda `/start` bosadi → 3 tildagi kutib olish xabari, til tanlash va telefon raqamini yuborish.
2. Mini App'da honim tanlab, buyurtmani tasdiqlaydi (naqd yoki karta orqali) → Mini App yopiladi →
   bot: *"Buyurtmangiz muvaffaqiyatli qabul qilindi! Kuryerimiz tez orada bog'lanadi."*
3. Buyurtma Admin Panelda ovozli signal bilan paydo bo'ladi. `OWNER_ID` yozilgan bo'lsa, bot egasiga ham
   tugmalar bilan keladi: **Tayyorlash → Yo'lga chiqdi → Yetkazildi** (yoki Bekor qilish).
4. Holat har o'zgarganda mijozga botda xabar boradi. Yetkazilgandan keyin mijoz Mini App'da izoh qoldiradi.
5. Karta orqali to'lovda mijoz chek rasmini Mini App'dan yoki botga yuboradi — chek egasiga va Admin Panelga keladi.
6. Mijoz botga oddiy matn yozsa — savol egasiga boradi; egasi shu xabarga **Reply** qilsa, javob mijozga yetadi.

## Menyu
Har bir honim 3 xil variantda sotiladi: **1 dona**, **bir martalik idishda** va **laganda** (porsiya — 10 yoki 15 dona).
Narxlar Admin Panel → Mahsulotlar'da o'zgartiriladi. Mijoz yetkazish vaqtini tanlaydi — kamida **2 soat** keyin,
ish vaqti ichida (Admin Panel → Sozlamalar, standart 09:00–21:00).

## Serverda (Netlify, bepul)
| | Manzil |
|---|---|
| Mini App | https://honim-house.netlify.app |
| Admin Panel | https://honim-house.netlify.app/admin |
| Bot | https://t.me/honim_house_bot (webhook) |

Statik fayllar (`site/` — Mini App ildizda, Admin `/admin` da) va bitta Netlify Function (`netlify/functions/server.js`)
— butun API, rasmlar va Telegram webhook. Sozlamalar Netlify → Site configuration → Environment variables'da.
Qayta joylash: `npm run build:netlify && netlify deploy --prod --no-build --dir site --functions netlify/functions`.

⚠️ Server ishlayotganda botni kompyuterda (START) ishga tushirmang — bitta bot ikki joyda ishlay olmaydi.

## Eng oson ishga tushirish (kompyuterda)
1. `.env.example` dan nusxa olib, nomini `.env` qiling va qiymatlarni to'ldiring.
2. **Windows:** `START-Windows.bat` ni ikki marta bosing. **Mac:** `START-Mac.command` ni ikki marta bosing.

Skript paketlarni o'rnatadi, bazani tayyorlaydi, Mini App uchun https tunnel ochadi (ngrok tokeni bo'lmasa —
ro'yxatdan o'tishsiz Cloudflare tunneli), manzilini `.env` ga yozadi va hammasini yoqadi.
Bot: https://t.me/honim_house_bot. Bot egasi (`OWNER_ID`) botga bir marta `/start` bosishi kerak.

## Qo'lda ishga tushirish
```bash
npm run setup     # paketlar + migratsiya + seed
npm run dev       # API + Bot, Mini App va Admin Panel
ngrok http 5173   # alohida terminalda; https manzilni .env dagi WEBAPP_URL ga yozing
```

| Buyruq | Vazifasi |
|---|---|
| `npm run go` | START skriptining o'zi (hammasi bitta buyruqda) |
| `npm run dev` | Hammasini ishga tushirish |
| `npm run db:migrate` | Bazada jadvallarni yaratish |
| `npm run db:seed` | 4 ta honim va 4 ta story qo'shish (rasmlar `prisma/seed-images` dan) |
| `npm run db:studio` | Bazani brauzerda ko'rish |

Boshlang'ich taom rasmlari naqsh medalyonlaridan yasalgan — Admin Panel → Mahsulotlar'da haqiqiy suratlarni yuklang.

## Bot buyruqlari
`/start` · `/buyurtmalarim` · `/telefon` · `/til` · `/yordam` — 3 tilda, bot tavsifi ham 3 tilda o'rnatiladi.

## Papka tuzilishi
```
src/
├── config/default.js            # Sozlamalar (.env)
├── core/bot.js                  # Bot instansiyasi (grammY)
├── database/connection.js       # Prisma ulanishi
├── models/                      # User, Product, Order, Review, Story, Setting, Upload
├── controllers/
│   ├── botController.js         # Bot javoblari, egaga xabarlar, holat tugmalari, support
│   ├── cartController.js        # Mini App API
│   └── adminController.js       # Admin Panel API (CRUD)
├── routes/                      # bot / client / admin yo'llari
├── middlewares/auth.middleware.js  # Telegram initData + admin JWT + validatsiya
├── services/analytics.js        # Statistika
├── utils/                       # i18n (3 til), format
└── index.js
prisma/   schema.prisma, migrations, seed.js
miniapp/  React Mini App
admin/    React Admin Panel (telefonga ilova sifatida o'rnatish mumkin — PWA)
```

---
Bot usmoai tomonidan yasaldi.
