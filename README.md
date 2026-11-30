# LingoUz — Til va ko'nikmalarni o'rganish platformasi

LingoUz — o'zbek tilida so'zlashuvchilar uchun ingliz tili (10 bo'lim, 180+ mashq, 10 hikoya), 40+ jahon tillari, Matematika (12 bo'lim), Shaxmat (9 bo'lim, 60+ jumboq + 3 darajali Minimax AI), Musiqa (7 bo'lim + pianino) hamda jonli suhbat sahnalarini birlashtirgan PWA va Android ilovasi.

## Mahalliy ishga tushirish

```bash
npm install
npm run dev
```

Ilova `http://localhost:3000` manzilida ishga tushadi.

## Testlarni ishga tushirish

```bash
npm test
```

## Google Play Store uchun Android `.aab` paketini yig'ish (Capacitor)

1. Web ilovani yig'ing:
```bash
npm run build
```

2. Capacitor Android loyihasini qo'shing va sinxronlang (`capacitor.config.ts` tayyor):
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
```

3. Release kalitini (Keystore) yarating:
```bash
keytool -genkey -v -keystore lingouz-release.keystore -alias lingouz -keyalg RSA -keysize 2048 -validity 10000
```

4. Android App Bundle (`.aab`) faylini yig'ing:
```bash
cd android
./gradlew bundleRelease
```
Tayyor `.aab` fayli `android/app/build/outputs/bundle/release/app-release.aab` manzilida yaratiladi.

5. Google Play Console ga yuklash:
- Play Console da yangi ilova yarating (`uz.lingouz.app`).
- `/store-assets` sahifasidan 8 ta 1080×1920 skrinshot, 512×512 ikonka va 1024×500 bannerni PNG qilib yuklab oling.
- `/store-listing` sahifasidan tayyor o'zbekcha nom va tavsiflarni ko'chiring.
- `/privacy` va `/terms` havolalarini kiriting.

## Muqobil usul: TWA (Bubblewrap) orqali APK/AAB yaratish

```bash
npm i -g @bubblewrap/cli
bubblewrap init --manifest https://your-domain.uz/manifest.webmanifest
bubblewrap build
```
