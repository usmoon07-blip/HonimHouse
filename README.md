# 🍕 Honim House — Telegram Bot + Mini App + Admin Panel

Loyiha 3 qismdan iborat va to'liq **sizning kompyuteringizda (localhost)** ishlaydi:

| Qism | Manzil | Vazifasi |
|---|---|---|
| **Backend (API + Bot)** | `http://localhost:4000` | Baza, buyurtmalar, Telegram bot |
| **Mini App** (mijozlar uchun) | `http://localhost:5173` | Telegram ichida ochiladigan pizza do'koni |
| **Admin Panel** | `http://localhost:5174` | Statistika, buyurtmalar, mahsulotlar, stories, izohlar, sozlamalar |

Dizayn **Honim House** logosidagi ranglarda (krem `#FBF8F0`, qizil `#C62F2F`, havorang `#4C97BD`,
zumrad `#1F9E72`, oltin `#EDB94E`, terrakota `#B8642E`) va zellige naqshi bilan.
Mini App va Admin Panel — 3 tilda (o'zbek, rus, ingliz).

## Ish jarayoni
1. Mijoz botda `/start` bosadi → 3 tildagi kutib olish xabari, til tanlash va telefon raqamini yuborish.
2. Mini App'da pizza tanlab, buyurtmani tasdiqlaydi (naqd yoki karta orqali) → Mini App yopiladi →
   bot: *"Buyurtmangiz muvaffaqiyatli qabul qilindi! Kuryerimiz tez orada bog'lanadi 🍕"*
3. Buyurtma Admin Panelda ovozli signal bilan paydo bo'ladi. `OWNER_ID` yozilgan bo'lsa, bot egasiga ham
   tugmalar bilan keladi: **👨‍🍳 Tayyorlash → 🛵 Yo'lga chiqdi → ✅ Yetkazildi** (yoki ❌ Bekor qilish).
4. Holat har o'zgarganda mijozga botda xabar boradi. Yetkazilgandan keyin mijoz Mini App'da izoh qoldiradi.
5. Karta orqali to'lovda mijoz chek rasmini Mini App'dan yoki botga yuboradi — chek egasiga va Admin Panelga keladi.
6. Mijoz botga oddiy matn yozsa — savol egasiga boradi; egasi shu xabarga **Reply** qilsa, javob mijozga yetadi.

## Eng oson ishga tushirish
1. `.env.example` dan nusxa olib, nomini `.env` qiling va qiymatlarni to'ldiring.
2. **Windows:** `START-Windows.bat` ni ikki marta bosing. **Mac:** `START-Mac.command` ni ikki marta bosing.

Skript paketlarni o'rnatadi, bazani tayyorlaydi, ngrok'ni ishga tushirib manzilini `.env` ga yozadi va hammasini yoqadi.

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
| `npm run db:seed` | 4 ta pizza va 4 ta story qo'shish |
| `npm run db:studio` | Bazani brauzerda ko'rish |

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
