# 🚀 CI/CD Pipeline Planı - 3D Model Exporter

## 📋 Genel Akış

```
Development Branch (geliştirme)
    ↓
    commits...
    commits...
    commits...
    ↓
git tag v1.7.7 (development branch'da)
git push origin v1.7.7
    ↓
GitHub Actions Tetiklenir
    ↓
1. Tag'den beri yapılan tüm commitleri topla
2. Release notları oluştur
3. ZIP ve CRX paketlerini oluştur
4. GitHub Release oluştur (development'tan)
5. Main branch'a merge et
6. Release'i yayınla
```

---

## 🌳 Branch Yapısı

### **main** (production)
- ✅ Sadece release edilmiş stable versiyonlar
- ✅ Tag atıldıktan sonra otomatik merge
- ❌ Direkt commit atılmaz

### **development** (geliştirme)
- ✅ Aktif geliştirme burada yapılır
- ✅ Tüm yeni özellikler ve bug fix'ler
- ✅ Tag buradan atılır: `git tag v1.7.7`

---

## 🏷️ Tag Sistemi

### Format:
```
v{MAJOR}.{MINOR}.{PATCH}
v1.7.7
```

### Kullanım:
```bash
# Development branch'dayken
git checkout development
git add .
git commit -m "feat: yeni özellik eklendi"
git tag v1.7.7
git push origin development
git push origin v1.7.7
```

---

## 📝 Release Notes Oluşturma

### Otomatik Toplama:
```
Önceki tag: v1.7.6
Yeni tag: v1.7.7

Aradaki tüm commitler:
- feat: 3D model preview eklendi
- fix: export hatası düzeltildi
- docs: README güncellendi
- style: popup UI iyileştirildi
```

### Release Başlığı:
```
v1.7.7 - 2026.12.21
```

### Release İçeriği:
```markdown
## 🎉 3D Model Exporter v1.7.7

**Release Date:** 21 Aralık 2026

### 📦 Downloads
- [3D-Model-Exporter.zip](link)
- [3D-Model-Exporter.crx](link)

### ✨ Changes Since v1.7.6

**Features:**
- ✨ 3D model preview eklendi
- ✨ Yeni export formatı desteği

**Bug Fixes:**
- 🐛 Export hatası düzeltildi
- 🐛 CORS sorunu çözüldü

**Documentation:**
- 📚 README güncellendi
- 📚 Yeni örnekler eklendi

**Improvements:**
- 🎨 Popup UI iyileştirildi
- ⚡ Performance optimizasyonu

### 📋 All Commits
- feat: 3D model preview eklendi (abc1234)
- fix: export hatası düzeltildi (def5678)
- docs: README güncellendi (ghi9012)
- style: popup UI iyileştirildi (jkl3456)

### 🔧 Installation
1. Download `3D-Model-Exporter.zip`
2. Extract files
3. Load in Chrome: chrome://extensions/
4. Enable "Developer mode"
5. Click "Load unpacked"

---

**Full Changelog:** v1.7.6...v1.7.7
```

---

## 📦 Paket Oluşturma

### 1. ZIP Paketi
```
3D-Model-Exporter.zip içeriği:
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

### 2. CRX Paketi
```
3D-Model-Exporter.crx
- Signed Chrome extension paketi
- Direkt install edilebilir
- Chrome://extensions/ drag & drop
```

---

## 🔄 Workflow Adımları

### Step 1: Trigger
```yaml
on:
  push:
    tags:
      - 'v*.*.*'
```
✅ development branch'da `v1.7.7` tag'i push edildiğinde tetiklenir

### Step 2: Version & Date Extraction
```yaml
- Get version from tag: v1.7.7 → 1.7.7
- Get current date: 2026.12.21
- Get previous tag: v1.7.6
```

### Step 3: Commit History Collection
```yaml
- Get commits between v1.7.6...v1.7.7
- Categorize by type:
  - feat: → Features
  - fix: → Bug Fixes
  - docs: → Documentation
  - style: → Improvements
  - perf: → Performance
  - refactor: → Code Quality
```

### Step 4: Build Packages
```yaml
- Create ZIP:
  - Include only necessary files
  - Name: 3D-Model-Exporter.zip
  
- Create CRX:
  - Pack extension with private key
  - Sign extension
  - Name: 3D-Model-Exporter.crx
```

### Step 5: Create Release
```yaml
- Title: v1.7.7 - 2026.12.21
- Body: Generated release notes
- Attachments:
  - 3D-Model-Exporter.zip
  - 3D-Model-Exporter.crx
- Target: development branch initially
```

### Step 6: Merge to Main
```yaml
- Create Pull Request: development → main
- Auto-merge (if no conflicts)
- Or: Direct merge via Actions
- Update main branch with new tag
```

### Step 7: Publish Release
```yaml
- Set release as published
- Notify (optional)
```

---

## 🎯 Commit Convention (Önerilen)

```bash
# Feature
git commit -m "feat: yeni 3D preview özelliği"

# Bug Fix
git commit -m "fix: export timeout sorunu"

# Documentation
git commit -m "docs: README güncellendi"

# Style/UI
git commit -m "style: popup tasarımı iyileştirildi"

# Performance
git commit -m "perf: export hızı optimize edildi"

# Refactor
git commit -m "refactor: inject.js yeniden düzenlendi"

# Test
git commit -m "test: export testleri eklendi"

# Chore
git commit -m "chore: dependencies güncellendi"
```

---

## 📊 Workflow Outputs

### Başarılı Release:
```
✅ Release Created: v1.7.7 - 2026.12.21
✅ Files Uploaded:
   - 3D-Model-Exporter.zip (45 KB)
   - 3D-Model-Exporter.crx (48 KB)
✅ Merged to main
✅ Release Published
```

### Release URL:
```
https://github.com/username/repo/releases/tag/v1.7.7
```

---

## 🔧 Manuel Kullanım

### Developer Workflow:
```bash
# 1. Development branch'da çalış
git checkout development

# 2. Geliştirme yap
# ... kod değişiklikleri ...

# 3. Commit at
git add .
git commit -m "feat: yeni özellik"
git push origin development

# 4. Daha fazla commit...
git commit -m "fix: bug düzeltme"
git push origin development

# 5. Release hazır olduğunda tag at
git tag v1.7.7
git push origin v1.7.7

# 6. GitHub Actions otomatik çalışır!
# 7. Bekle, release oluşsun
# 8. Main'e otomatik merge olur
```

---

## ⚠️ Önemli Notlar

### 1. İlk Release:
```bash
# Eğer önceki tag yoksa:
- v1.0.0 → "Initial Release"
- Tüm commitler listelenir
```

### 2. Version Numaralandırma:
```
MAJOR.MINOR.PATCH
  1  .  7  .  7

MAJOR: Breaking changes
MINOR: New features (backwards compatible)
PATCH: Bug fixes
```

### 3. Branch Protection:
```yaml
main:
  - Protected branch
  - No direct pushes
  - Only via PR or Actions

development:
  - Open for commits
  - Tag here for release
```

### 4. CRX Signing:
```
- Private key gerekli (.pem file)
- İlk build'de key oluşturulur
- Sonraki build'lerde aynı key kullanılır
- Key'i secrets'ta sakla: CRX_PRIVATE_KEY
```

---

## 📁 Gerekli Dosyalar

### 1. `.github/workflows/release.yml`
Main CI/CD workflow

### 2. `.github/workflows/merge-to-main.yml`
Development → Main merge workflow

### 3. `scripts/generate-release-notes.js`
Release notes generator

### 4. `scripts/build-crx.js`
CRX builder script

---

## ✅ Implementation Checklist

- [ ] release.yml workflow oluştur
- [ ] merge-to-main.yml workflow oluştur
- [ ] Release notes generator script
- [ ] CRX builder script
- [ ] README'de CI/CD dokümantasyonu
- [ ] Test release (v0.0.1)
- [ ] Production release (v1.0.0)

---

## 🎉 Sonuç

**Ne zaman?** `git tag v1.7.7` push edildiğinde
**Nereden?** development branch
**Ne olur?**
1. ✅ Commitler toplanır
2. ✅ Release notes oluşturulur
3. ✅ ZIP + CRX paketlenir
4. ✅ GitHub Release yapılır
5. ✅ Main'e merge edilir
6. ✅ Kullanıma hazır!

**Developer sadece:**
```bash
git tag v1.7.7
git push origin v1.7.7
```

**Gerisi otomatik! 🚀**
