# 🔧 GitHub Repository Setup Guide

## 📋 İlk Kurulum (Yeni Repo)

### 1. GitHub'da Repository Oluştur

```
https://github.com/new

Repository name: 3d-model-exporter
Description: Chrome extension for detecting and exporting 3D models from Three.js/WebGL canvases
Visibility: Public
✅ Add README
✅ Add .gitignore (Node)
❌ Add license (zaten var)
```

### 2. Local'i GitHub'a Bağla

```bash
cd c:\Users\PC1\Desktop\projects\web-model-exporter

# Git init (eğer henüz yapılmadıysa)
git init

# Remote ekle
git remote add origin https://github.com/USERNAME/3d-model-exporter.git

# Branch oluştur ve commit
git add .
git commit -m "Initial commit: Chrome extension for 3D model export"

# Main branch'ı push et
git push -u origin main
```

---

## 🌳 Branch Yapısını Oluştur

### Development Branch Oluştur

```bash
# Development branch oluştur
git checkout -b development

# İlk push
git push -u origin development
```

### Branch Protection Ayarları (GitHub'da)

```
Settings → Branches → Branch protection rules

Branch name pattern: main
✅ Require pull request reviews before merging
✅ Require status checks to pass before merging
✅ Require conversation resolution before merging
✅ Require linear history
✅ Include administrators

Apply
```

---

## 🔐 Secrets Ayarları (Optional)

Eğer CRX signing yapacaksanız:

```
Settings → Secrets and variables → Actions → New repository secret

Name: CRX_PRIVATE_KEY
Value: (private key content - .pem dosyasının içeriği)

Add secret
```

---

## ⚙️ Actions Ayarları

```
Settings → Actions → General

Actions permissions:
○ Allow all actions and reusable workflows

Workflow permissions:
○ Read and write permissions
✅ Allow GitHub Actions to create and approve pull requests

Save
```

---

## 📊 Repository Ayarları

### General Settings

```
Settings → General

Features:
✅ Issues
✅ Projects
✅ Discussions (optional)
✅ Releases

Pull Requests:
✅ Allow squash merging
✅ Allow merge commits
✅ Allow rebase merging
✅ Automatically delete head branches
```

### About Section (Repo ana sayfası)

```
⚙️ (Settings icon) → About

Description: 
  Chrome Extension for detecting and exporting 3D models from Three.js/WebGL canvases

Website: 
  https://github.com/USERNAME/3d-model-exporter

Topics (tags):
  chrome-extension
  threejs
  webgl
  3d-models
  gltf
  manifest-v3
  javascript
  browser-extension

✅ Releases
✅ Packages
❌ Deployments (not needed)

Save changes
```

---

## 🏷️ Topics/Tags Ekle

Repository'ye tag'ler ekle (GitHub search için):

```
chrome-extension
manifest-v3
threejs
webgl
3d-graphics
gltf
glb
obj
three-js
browser-extension
developer-tools
javascript
typescript
3d-models
model-export
```

---

## 📝 README Badges Ekle

README.md'nin başına ekle:

```markdown
# 🎨 3D Model Exporter

![Version](https://img.shields.io/github/v/release/USERNAME/3d-model-exporter)
![License](https://img.shields.io/github/license/USERNAME/3d-model-exporter)
![Stars](https://img.shields.io/github/stars/USERNAME/3d-model-exporter)
![Issues](https://img.shields.io/github/issues/USERNAME/3d-model-exporter)
![Downloads](https://img.shields.io/github/downloads/USERNAME/3d-model-exporter/total)

Chrome Extension for detecting and exporting 3D models from Three.js/WebGL canvases.
```

---

## 🎯 İlk Release Test

### Test Release v0.0.1

```bash
# Development branch'dayken
git checkout development

# Tüm dosyaları commit
git add .
git commit -m "feat: initial release setup"
git push origin development

# Test tag oluştur
git tag v0.0.1
git push origin v0.0.1

# GitHub Actions'ı izle
# https://github.com/USERNAME/3d-model-exporter/actions
```

### Kontrol Et

1. ✅ Actions çalıştı mı?
2. ✅ Release oluşturuldu mu?
3. ✅ 3D-Model-Exporter.zip var mı?
4. ✅ Main'e merge oldu mu?

### Test Release Sil (Optional)

```bash
# Local tag sil
git tag -d v0.0.1

# Remote tag sil
git push origin :refs/tags/v0.0.1

# GitHub'da release'i manuel sil
# Releases → v0.0.1 → Delete
```

---

## 🚀 Production Release v1.0.0

### Hazırlık

```bash
# Development'ta tüm özellikler hazır mı kontrol et
git checkout development
git status

# Test yap
# - Extension yükle ve test et
# - Tüm özellikler çalışıyor mu?
# - Dokümantasyon güncel mi?
```

### Release

```bash
# Version 1.0.0 tag oluştur
git tag v1.0.0

# Push et
git push origin v1.0.0

# GitHub Actions otomatik çalışır
# 2-3 dakika bekle

# Kontrol et
# https://github.com/USERNAME/3d-model-exporter/releases
```

---

## 📂 Repo Yapısı (Final)

```
3d-model-exporter/
├── .github/
│   └── workflows/
│       └── release.yml          ← CI/CD workflow
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   ├── icon128.png
│   └── create-icons.html
├── lib/
│   ├── GLTFExporter.js
│   ├── OBJExporter.js
│   └── three.module.min.js
├── scripts/
│   ├── generate-release-notes.js
│   └── build-crx.js
├── manifest.json
├── popup.html
├── popup.js
├── content.js
├── inject.js
├── LICENSE
├── README.md
├── QUICKSTART.md
├── INSTALLATION.md
├── BUILD-GUIDE.md
├── RELEASE-WORKFLOW.md
├── CI-CD-PLAN.md
├── GITHUB-SETUP.md           ← Bu dosya
├── package.json
├── .gitignore
└── test-page.html
```

---

## 🔄 Günlük Workflow

### Developer

```bash
# Morning: Pull latest
git checkout development
git pull origin development

# Work
git add .
git commit -m "feat: new feature"
git push origin development

# More work...
git commit -m "fix: bug fix"
git push origin development

# End of day/week: Release
git tag v1.7.8
git push origin v1.7.8

# Done! GitHub handles the rest
```

### Users

```
1. GitHub'da Releases'e git
2. Latest release'i indir (3D-Model-Exporter.zip)
3. Extract ve Chrome'da yükle
4. Kullan!
```

---

## 📊 GitHub Insights

### Aktifleştir

```
Insights → Community Standards

✅ Description
✅ README
✅ Code of conduct
✅ Contributing guidelines
✅ License
✅ Issue templates
✅ Pull request template
```

### Issue Templates Oluştur

```
.github/ISSUE_TEMPLATE/bug_report.md
.github/ISSUE_TEMPLATE/feature_request.md
```

---

## 🎨 Social Preview Image

Repo için preview image oluştur:

```
Settings → General → Social preview

Upload image: 1280x640 pixels
(Extension'ın screenshot'ı veya logo)

Save
```

---

## ⭐ Repository Öne Çıkarma

### README'de Badges

```markdown
![Chrome Web Store](https://img.shields.io/chrome-web-store/v/EXTENSION_ID)
![Users](https://img.shields.io/chrome-web-store/users/EXTENSION_ID)
![Rating](https://img.shields.io/chrome-web-store/rating/EXTENSION_ID)
```

### Topics

En az 5-6 relevant tag ekle

### Description

Açıklayıcı ve keyword-rich

### Website

GitHub Pages veya Chrome Web Store linki

---

## 🔍 Troubleshooting

### Actions Çalışmıyor

```bash
# Permissions kontrol et
Settings → Actions → General → Workflow permissions
○ Read and write permissions

# Branch kontrol et
# Tag development'tan mı atıldı?
git log --oneline --graph --all
```

### Merge Conflict

```bash
# Main'i development'a merge et
git checkout development
git merge main
# Conflict'leri çöz
git push origin development

# Tekrar tag at
git tag -d v1.7.8
git tag v1.7.8
git push origin v1.7.8
```

### Release Duplicate

```bash
# GitHub'da release'i sil
# Tag'i sil
git push origin :refs/tags/v1.7.8

# Yeniden oluştur
git tag v1.7.8
git push origin v1.7.8
```

---

## ✅ Setup Checklist

- [ ] GitHub repo oluşturuldu
- [ ] Local repo bağlandı
- [ ] main ve development branch'ları var
- [ ] .github/workflows/release.yml eklendi
- [ ] scripts/ klasörü oluşturuldu
- [ ] Actions enabled
- [ ] Branch protection (optional)
- [ ] README badges eklendi
- [ ] Topics/tags eklendi
- [ ] Test release yapıldı (v0.0.1)
- [ ] Production release hazır (v1.0.0)

---

**GitHub setup tamamlandı! 🎉**

Artık `git tag v1.0.0` → `git push origin v1.0.0` ile release yapabilirsin!
