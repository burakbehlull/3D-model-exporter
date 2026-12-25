# 🏗️ MeshGrab - Build & Release Guide

## 📦 Hangi Dosyalar ZIP'e Dahil Edilmeli?

### ✅ ZORUNLU Dosyalar (Extension için gerekli)

```
manifest.json          → Extension tanımı
popup.html            → Kullanıcı arayüzü
popup.js              → UI mantığı
content.js            → Bridge script
inject.js             → Page context script

icons/
  ├── icon16.png      → Toolbar icon
  ├── icon48.png      → Extension yönetimi icon
  └── icon128.png     → Chrome Web Store icon

lib/
  ├── GLTFExporter.js → GLTF/GLB export
  ├── OBJExporter.js  → OBJ export
  └── three.module.min.js → Placeholder
```

### 🔵 OPSIYONEL (Önerilir)

```
LICENSE               → Lisans bilgisi (Chrome Web Store için önerilir)
```

### ❌ DAHİL ETMEYİN (Sadece development/documentation)

```
README.md            → GitHub'da göster, ZIP'e koyma
QUICKSTART.md        → GitHub'da göster
INSTALLATION.md      → GitHub'da göster
PROJECT-SUMMARY.md   → GitHub'da göster
FIXES.md             → GitHub'da göster
RELOAD-INSTRUCTIONS.txt → GitHub'da göster
package.json         → NPM için, extension kullanmıyor
create-icons.js      → Development tool
test-page.html       → Test için, extension kullanmıyor
build.js             → Build script
icons/create-icons.html → Development tool
icons/*.svg          → Sadece PNG gerekli
.github/             → GitHub Actions, ZIP'e girmesin
.gitignore           → Git için
```

---

## 🔨 Manuel Build (Basit Yöntem)

### Windows (PowerShell)

```powershell
# 1. dist klasörü oluştur
mkdir dist

# 2. Gerekli dosyaları ZIP'le
Compress-Archive -Path `
  manifest.json, `
  popup.html, `
  popup.js, `
  content.js, `
  inject.js, `
  icons, `
  lib, `
  LICENSE `
  -DestinationPath "dist/meshgrab-v1.0.0.zip" -Force

# 3. Kontrol et
ls dist/
```

### Linux/Mac

```bash
# Gerekli dosyaları ZIP'le
zip -r dist/meshgrab-v1.0.0.zip \
  manifest.json \
  popup.html \
  popup.js \
  content.js \
  inject.js \
  icons/icon*.png \
  lib/*.js \
  LICENSE

# Kontrol et
ls -lh dist/
```

---

## 🤖 Otomatik Build (Node.js Script)

### Kullanım

```bash
# Build script çalıştır
npm run build
```

### Ne Yapar?

1. ✅ manifest.json'dan version okur
2. ✅ Gerekli dosyaların varlığını kontrol eder
3. ✅ dist/ klasörü oluşturur
4. ✅ `meshgrab-v{version}.zip` oluşturur
5. ✅ Dosya boyutunu gösterir

### Çıktı Örneği

```
🔨 Building MeshGrab Extension...

📦 Version: 1.0.0
✓ Created dist/ directory

📋 Checking required files...
  ✓ manifest.json
  ✓ popup.html
  ✓ popup.js
  ✓ content.js
  ✓ inject.js
  ✓ icons/icon16.png
  ✓ icons/icon48.png
  ✓ icons/icon128.png
  ✓ lib/GLTFExporter.js
  ✓ lib/OBJExporter.js
  ✓ lib/three.module.min.js
  ✓ LICENSE (optional)

📦 Creating ZIP archive...
✓ ZIP created successfully: meshgrab-v1.0.0.zip
✓ Size: 45.32 KB
✓ Location: dist/meshgrab-v1.0.0.zip

✅ Build completed successfully!

📤 Next steps:
   • Upload to Chrome Web Store
   • Create GitHub Release
   • Share with users
```

---

## 🚀 GitHub Actions CI/CD

### Nasıl Çalışır?

1. **Tag push edildiğinde otomatik build:**
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

2. **GitHub Actions:**
   - Kodu checkout eder
   - ZIP oluşturur
   - GitHub Release oluşturur
   - ZIP'i release'e ekler

3. **Sonuç:**
   - `https://github.com/kullaniciadi/meshgrab/releases`
   - Otomatik release v1.0.0 oluşturulur
   - `meshgrab-v1.0.0.zip` dosyası eklenir

### Manuel Trigger

```bash
# GitHub Actions'ı manuel tetikle
# GitHub → Actions → "Build and Release" → "Run workflow"
```

---

## 📋 Release Checklist

### Yeni Version Çıkarmadan Önce

- [ ] Tüm değişiklikleri test et
- [ ] manifest.json'da version numarasını güncelle
- [ ] README.md'yi güncelle (gerekirse)
- [ ] CHANGELOG ekle/güncelle (opsiyonel)
- [ ] Git commit ve push

### Release Süreci

```bash
# 1. Version'ı güncelle (manifest.json)
# "version": "1.0.1" gibi

# 2. Commit
git add .
git commit -m "Release v1.0.1"

# 3. Tag oluştur
git tag v1.0.1

# 4. Push (tag ile birlikte)
git push origin main
git push origin v1.0.1

# 5. GitHub Actions otomatik çalışır
# 6. GitHub Releases'de ZIP'i indir
```

---

## 🌐 Chrome Web Store'a Yükleme

### ZIP Hazırlama

```bash
# Build script ile
npm run build

# Manuel (PowerShell)
Compress-Archive -Path manifest.json,popup.html,popup.js,content.js,inject.js,icons,lib,LICENSE -DestinationPath "dist/meshgrab-chrome-store.zip" -Force
```

### Upload Süreci

1. **Chrome Web Store Developer Dashboard**
   - https://chrome.google.com/webstore/devconsole/

2. **Yeni Extension Oluştur**
   - "New Item" tıkla
   - ZIP'i upload et

3. **Store Listing Doldur**
   - Başlık: MeshGrab
   - Açıklama: README.md'den kopyala
   - Kategori: Developer Tools
   - Screenshots: Test page'den ekran görüntüleri
   - Icons: Zaten ZIP'te var

4. **Privacy Disclosure**
   - Extension hiç data collection yapmıyor
   - Privacy policy gerekmez
   - Permissions açıklaması yaz

5. **Submit for Review**
   - Google review süreci 1-7 gün sürer

---

## 📦 ZIP İçeriğini Doğrulama

### Oluşturulan ZIP'i Kontrol Et

```powershell
# PowerShell ile içeriği göster
Expand-Archive -Path "dist/meshgrab-v1.0.0.zip" -DestinationPath "dist/verify" -Force
tree /F dist/verify
```

### Beklenen Yapı

```
dist/verify/
├── manifest.json
├── popup.html
├── popup.js
├── content.js
├── inject.js
├── LICENSE
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── lib/
    ├── GLTFExporter.js
    ├── OBJExporter.js
    └── three.module.min.js
```

### Test Et

```bash
# 1. ZIP'i extract et
# 2. Chrome'da yükle (Load unpacked)
# 3. Test page ile test et
# 4. Her format ile export dene
```

---

## 🔄 Version Numaralandırma

### Semantic Versioning (Önerilen)

```
MAJOR.MINOR.PATCH
  1  .  0  .  0

MAJOR: Uyumsuz API değişiklikleri
MINOR: Yeni özellikler (geriye dönük uyumlu)
PATCH: Bug fix'ler
```

### Örnekler

```
1.0.0 → İlk release
1.0.1 → Bug fix
1.1.0 → Yeni feature (örn: FBX desteği)
2.0.0 → Breaking change (örn: Manifest V4)
```

---

## 📊 Build Sonrası Metrikler

### Önemli Kontroller

✅ **ZIP boyutu:** 50 KB civarı olmalı (max 2 MB)
✅ **Dosya sayısı:** 11-12 dosya
✅ **manifest.json:** Geçerli syntax
✅ **İconlar:** Üç boyut da mevcut
✅ **Exporters:** Her iki library de dahil

### ZIP'i Test Et

```bash
# 1. Extract
# 2. Chrome → Load unpacked
# 3. Errors var mı kontrol et
# 4. Test page'de scan çalışıyor mu?
# 5. Export çalışıyor mu?
```

---

## 🎯 Sonraki Adımlar

### Build Sonrası

1. ✅ ZIP'i indir (dist/ klasöründen)
2. ✅ Chrome'da test et
3. ✅ GitHub Release oluştur
4. ✅ Chrome Web Store'a upload et
5. ✅ README'de download link'i güncelle

### Distribution

- **GitHub Releases:** İndirmeler için
- **Chrome Web Store:** Resmi dağıtım
- **Direct ZIP:** Beta testerlar için

---

## 📞 Yardım

### Build Sorunları

```bash
# Node.js yoksa
# Windows: https://nodejs.org/ indir

# Build script çalışmıyorsa
node --version  # 16+ olmalı
npm --version   # 8+ olmalı

# Manuel ZIP oluştur (yukarıdaki PowerShell komutu)
```

### CI/CD Sorunları

```bash
# GitHub Actions çalışmıyorsa:
# 1. .github/workflows/release.yml dosyası var mı?
# 2. Tag doğru formatta mı? (v1.0.0)
# 3. GitHub Settings → Actions → Enabled?
```

---

**Build hazır! 🎉**

Artık `npm run build` ile ZIP oluşturabilir veya GitHub'a tag push ederek otomatik release yapabilirsiniz.
