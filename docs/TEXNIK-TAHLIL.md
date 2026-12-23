# Texnik tahlil va reja

Holat: tahlil dastlabki (transkriptlar olinmagan). Qaror: **avval veb-studiya, Telegram bot keyinroq**. Sana: 2026-12-23.

Belgilar:
- **[K]** — jonli saytda yoki video tavsifida bevosita ko'rilgan
- **[T]** — taxmin, streamda tasdiqlanmagan
- **[Q]** — qo'shimcha: loyiha talabida bor, lekin manbada ko'rilmagan

## 1. Manbalar

| Manba | Nima olindi |
|---|---|
| [1-kun](https://www.youtube.com/watch?v=TZbOk6ozPPI) (20-dekabr) | Faqat tavsif: g'oya tanlash, bozorni tekshirish |
| [2-kun](https://www.youtube.com/watch?v=UQ223wViv_0) (21-dekabr) | Faqat tavsif: MVP, landing, tariflar, mini app wireframe |
| [3-kun](https://www.youtube.com/watch?v=DqrplRV-RNo) (22-dekabr) | Faqat tavsif: reklama akkaunti, loyihani yakunlash |
| [4-kun](https://www.youtube.com/watch?v=FJUBZ5yQftw) (23-dekabr) | Faqat tavsif: birinchi reklama, lidlar, sotuv |
| [qilichbek.com](https://qilichbek.com/) | HTML, brauzerdagi JS, desktop va mobil ko'rinish |
| [Muallif kanali](https://t.me/s/dasturchi_pf) | Oxirgi postlar: chellenj shartlari; texnologiyalar yoki AI xizmatlar aytilmagan |
| [Bot sahifasi](https://t.me/qilichbek_ai) | Nomi "Qilichbek - AI video yordamchi" va qisqa tavsif |

**Olinmagan:** streamlarning o'zi va transkriptlari (YouTube bot tekshiruvi bilan yopgan), bot ichidagi oqim, mini app, chellenj kanalidagi postlar (faqat a'zolarga), backend kodi, DB sxemasi.
Shuning uchun quyida bot, mini app va AI qismi asosan [T].

## 2. Manbadagi mahsulot aslida nima

O'zi ishlaydigan "AI Video Studio" emas, **AI avatar bilan kontent tayyorlab berish xizmati** [K]:

1. Mijoz landingda telefon raqamini qoldiradi.
2. 5 soniyadan keyin Telegram botga o'tkaziladi.
3. Mijoz 2–5 daqiqalik video beradi, undan avatar yaratiladi.
4. Bot ssenariy tayyorlaydi, mijoz tasdiqlaydi yoki tuzatadi.
5. Montaj qilingan video mini ilovada ko'rinadi va sanaga joylanadi.
6. Vaqti kelganda bot eslatadi.

Saytda ro'yxatdan o'tish, dashboard, kredit va onlayn to'lov **yo'q** [K].

## 3. Talab va manba farqi

| Talab | Manbada | Belgi |
|---|---|---|
| O'zbekcha, responsive | Bor | [K] |
| AI video (avatar) | Xizmat sifatida va'da qilingan | [K], ichki ishlashi [T] |
| React + TypeScript | Landing Astro'da | [Q] stack almashtiriladi |
| Node.js + Express | `POST /api/lead` bor, server texnologiyasi noma'lum | [Q] |
| MongoDB | Noma'lum | [Q] |
| Foydalanuvchi paneli | Veb emas, Telegram mini app | [Q] |
| Admin panel | Ko'rilmagan | [Q] |
| Kredit va to'lov | Oylik tariflar bor, to'lov yo'q | [Q] |

## 4. Texnologiyalar

- Landing: Astro, statik, Cloudflare orqali [K]
- Shrift: Geist Variable [K]
- Analitika: Meta Pixel hodisalari kodda bor, `pixelId` hozircha bo'sh [K]
- AI provayderlar: **noma'lum**

## 5. UI/UX [K]

Ranglar: fon `#0b0b0b`, `#141414`; karta `#131517`; yuza `#1a1a1a`; chiziq `#222`; matn `#f7f7f8`; xira matn `#8c8c8c`; aksent `#d1fe17` (hover `#c0ec00`, ustidagi matn `#0b0b0b`); xato `#ff6b6b`.

Bo'limlar tartibi:
1. Hero: ovozsiz boshlanadigan video va ovoz tugmasi, sarlavha, `+998` telefon maydoni, "Ariza qoldirish"
2. Keyslar: 3 ta vertikal video karta (hozir bo'sh shablon), mobilda gorizontal suriladi
3. Imkoniyatlar: 6 ta karta
4. Tariflar: chegirma banneri va 3 ta tarif, "Pro" aksent rangda
5. Kompaniya ma'lumotlari (hozir shablon) va footer

| Tarif | Narx | Videolar | Qo'shimcha |
|---|---|---|---|
| Start | $99 (chizilgan $198) | 5 + 2 | montaj, 1080p, avatar, AI ssenariy, kalendar |
| Pro | $199 (chizilgan $398) | 20 | Start + 2K |
| Biznes | $499 (chizilgan $998) | 60 tagacha | Pro + ssenariyni jamoa yozadi |

### Ariza formasi mantiqi [K]
- 9 xonali raqam va operator kodi tekshiriladi; xato matnlari o'zbekcha
- `company` — botlarga qarshi yashirin maydon
- Tarif tugmasi formaga tarifni yozib, unga suradi
- UTM, `fbclid`, referrer va tasodifiy `vid` `localStorage` da saqlanadi
- `POST /api/lead` ga `phone, plan, billing, company, page_url, fbp, fbc, vid, utm_*` ketadi
- Muvaffaqiyatdan keyin 5 soniyalik oyna, so'ng `t.me/<bot>?start=w_<vid>`: ariza va Telegram foydalanuvchisi shu orqali bog'lanadi

## 6. Taklif qilinayotgan arxitektura [Q]

```
apps/web      React + TypeScript + Vite: landing, foydalanuvchi va admin paneli
apps/api      Express + TypeScript: REST API, webhooklar
apps/worker   navbatdagi ishlar: ssenariy, ovoz, avatar, render
packages/shared   umumiy tiplar va validatsiya
MongoDB · Redis (navbat) · S3-mos fayl ombori
```

Video yaratish oqimi:
`mavzu/ovozli xabar → matnga aylantirish → ssenariy → tasdiq → ovoz → avatar video → subtitr/montaj → omborga → bildirishnoma`

Har bir AI xizmat alohida adapter ortida turadi, provayderni almashtirish mumkin. Kalit bo'lmasa, tizim xato ko'rsatadi; soxta natija qaytarmaydi.

### AI integratsiyalari (nomzodlar)

| Vazifa | Nomzod | Holat |
|---|---|---|
| Shaxsiy avatar | HeyGen API | Avatarni API orqali yaratish shartlari bo'yicha manbalar zid: [yordam sahifasi](https://help.heygen.com/en/articles/10060327-heygen-credits) pay-as-you-go deydi, [narx sahifasi](https://www.heygen.com/api-pricing) Enterprise deydi |
| O'zbekcha ovoz | [ElevenLabs](https://elevenlabs.io/text-to-speech/uzbek) | O'zbekcha TTS sahifasi bor; **ovoz klonlash o'zbekchada tasdiqlanmagan** |
| Nutqni matnga | [ElevenLabs Scribe](https://elevenlabs.io/hi/speech-to-text/uzbek) | O'zbekcha bor, e'lon qilingan xatolik ~16% |
| Ssenariy | LLM API | Provayder tanlanadi |
| Montaj, subtitr | FFmpeg | O'z serverimizda |

## 7. MongoDB kolleksiyalari [Q]

| Kolleksiya | Asosiy maydonlar |
|---|---|
| `users` | phone, passwordHash, role, telegramId, status |
| `leads` | phone, plan, vid, utm, referrer, status |
| `plans` | code, priceUzs, credits, maxResolution, isActive |
| `subscriptions` | userId, planId, periodStart, periodEnd, status |
| `creditLedger` | userId, delta, reason, refId (balans shu yozuvlardan; o'zgartirilmaydi) |
| `payments` | userId, provider, amountTiyin, providerTxId (unique), state |
| `avatars` | userId, sourceKey, consentAt, providerId, status |
| `scripts` | userId, topic, body, version, status |
| `videos` | userId, avatarId, scriptId, status, outputKey, creditCost, error |
| `scheduleItems` | userId, videoId, publishAt, status |
| `auditLogs` | actorId, action, target, createdAt |

## 8. Kredit va to'lov [Q]

- Kredit ish boshlanganda band qilinadi, tugaganda yechiladi, xatoda qaytariladi
- To'lov faqat provayder server chaqiruvi orqali tasdiqlanadi, brauzer javobiga ishonilmaydi
- Bir tranzaksiya ikki marta kredit bermaydi (unique `providerTxId`)
- Payme: JSON-RPC, summalar tiyinda. Click: rasmiy hujjat hali o'qilmagan
- Tariflar dollarda ko'rsatilgan, mahalliy to'lov so'mda; narx siyosati kerak

## 9. Xavfsizlik

- Avatar faqat shaxsning yozma/video roziligi bilan; rozilik saqlanadi
- API kalitlar faqat serverda; fayllar vaqtinchalik imzolangan havolada
- Rol tekshiruvi serverda, rate limit, kiruvchi ma'lumot validatsiyasi, webhook imzosi
- Shaxsiy ma'lumotlarni (yuz, ovoz) saqlash bo'yicha O'zbekiston qonunchiligini yurist bilan tekshirish kerak

## 10. Nusxalash chegarasi

Tuzilma va xatti-harakat qayta yaratiladi. Quyidagilar **olinmaydi**: `qilichbek.com` nomi, muallif yuzi tushgan hero video, bot va kontaktlar. O'z brendingiz, matnlaringiz va videongiz qo'yiladi.

### Landing namunadan nimasi bilan farq qiladi
- Chegirma banneri, chizilgan narxlar va sovg'a yo'q: haqiqiy aksiya bo'lganda qo'shiladi
- "Keyslar" va kompaniya ma'lumotlari yo'q: namunada ham bo'sh shablon, haqiqiy ma'lumot kelganda qo'shiladi
- Hero'da video o'rnida chizma; arizadan keyin Telegram o'rniga hisob ochish taklif qilinadi
- Meta Pixel ulanmagan

## 11. Bosqichlar

Har bosqich testdan o'tmaguncha keyingisi boshlanmaydi.

| # | Bosqich | Tekshiruv |
|---|---|---|
| 0 | AI sinovi: o'zbekcha ovoz + 1 ta avatar video | Sifatni siz baholaysiz |
| 1 | Loyiha skeleti, DB, CI | Build va testlar |
| 2 | Landing va ariza formasi | Desktop/mobil, forma xatolari |
| 3 | Kirish, rollar | Ruxsatsiz kirish testlari |
| 4 | Avatar va ssenariy | Haqiqiy API bilan |
| 5 | Video navbati, render | To'liq oqim, xato va qayta urinish |
| 6 | Kredit va to'lov | Sandbox, takroriy webhook |
| 7 | Foydalanuvchi paneli, kalendar | E2E |
| 8 | Admin panel | Rol va audit testlari |
| 9 | Telegram bot va mini app | Transkriptdan keyin aniqlanadi |
| 10 | Deploy, monitoring | Yakuniy tekshiruv |

Bajarildi: 1, 2, 3 va 8 dan arizalar bo'limi. 0-bosqich API kalitlarini kutmoqda; 4-bosqich undan oldin boshlanmaydi: o'zbekcha ovoz sifati yetmasa, mahsulotning asosi o'zgaradi.

## 12. Ochiq savollar

1. ~~Mahsulot shakli~~ — hal qilindi: avval veb-studiya, Telegram bot keyinroq
2. 2- va 3-kun transkriptlari
3. Brend nomi
4. To'lov: Payme yoki Click, merchant shartnoma bormi?
5. AI provayderlar uchun oylik byudjet
