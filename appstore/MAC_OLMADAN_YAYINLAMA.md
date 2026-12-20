# Mac Cihazı Olmadan App Store'a Yayınlama Rehberi

Apple, iOS `.ipa` dosyasını derlemek için macOS + Xcode zorunlu tutar; ancak **fiziksel bir Mac almanıza gerek yoktur**. Bu projeye bulut üzerinde çalışan **iki hazır macOS build hattı** eklendi:

1. **Codemagic** ([codemagic.yaml](../codemagic.yaml)) — *En kolay seçenek* (aylık ücretsiz macOS build hakkı verir, imzalama arayüzü çok basittir).
2. **GitHub Actions** ([.github/workflows/ios-build.yml](../.github/workflows/ios-build.yml)) — Tamamen GitHub içinde otomatik `macos-latest` derlemesi ve TestFlight yüklemesi.

---

## İhtiyacınız Olan Tek Hesaplar
1. **GitHub hesabı** (Ücretsiz)
2. **Apple Developer Program hesabı** (Yıllık $99 — Apple'ın zorunlu geliştirici ücreti, kimlik doğrulaması sizden istenir)
3. **Codemagic hesabı** (Ücretsiz plan yeterli)

---

## Adım 1: Projeyi GitHub'a Yükleyin
Proje klasöründe (`C:\Users\mutlu\.gemini\antigravity\scratch\medieval-life-sim`) şu komutları çalıştırın:

```powershell
git init
git add .
git commit -m "Initial App Store ready release"
git branch -M main
git remote add origin https://github.com/KULLANICI_ADINIZ/ash-and-crown.git
git push -u origin main
```

---

## Adım 2: Codemagic ile Otomatik TestFlight / App Store Yükleme (Önerilen)
1. [codemagic.io](https://codemagic.io) adresine GitHub ile giriş yapın ve `ash-and-crown` deposunu ekleyin.
2. **Team Settings → Integrations → Developer Portal** bölümünden Apple App Store Connect API anahtarınızı (`.p8`, `Key ID`, `Issuer ID`) ekleyin ve adını `app_store_connect_key` yapın.
3. **Start new build** diyerek **`Ash & Crown — iOS App Store Release`** iş akışını çalıştırın.
4. Codemagic bulutta bir Mac mini M2 açar; `www/` paketini derler, Capacitor iOS projesini oluşturur, `PrivacyInfo.xcprivacy` ve `icon-1024.png` ikonunu ekler, uygulamayı imzalar ve doğrudan **TestFlight / App Store Connect**'e yükler.

---

## Adım 3: App Store Connect'te Yayına Alın
1. [appstoreconnect.apple.com](https://appstoreconnect.apple.com) adresinde yeni uygulama oluşturun (`com.ashandcrown.lifesim`).
2. [APP_STORE_METADATA.md](./APP_STORE_METADATA.md) içindeki TR/EN açıklama, başlık ve anahtar kelimeleri yapıştırın.
3. [PRIVACY_POLICY.md](./PRIVACY_POLICY.md) dosyasını ücretsiz bir HTTPS linkte yayınlayıp URL'sini girin (ör. GitHub Pages).
4. TestFlight'a düşen build'i seçin ve **Submit for Review**'a basın.
