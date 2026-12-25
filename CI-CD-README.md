# 🚀 CI/CD Quick Reference

## ⚡ TL;DR - Hızlı Kullanım

```bash
# Development'ta geliştir
git checkout development
git add .
git commit -m "feat: yeni özellik"
git push origin development

# Release yap
git tag v1.7.7
git push origin v1.7.7

# Bittu! 🎉 GitHub Actions halleder:
# - Release notes oluşturur
# - 3D-Model-Exporter.zip paketler
# - GitHub Release yapar
# - Main'e merge eder
```

---

## 📂 Proje Yapısı

```
web-model-exporter/
├── 🔧 Extension Files (ZIP'e dahil)
│   ├── manifest.json
│   ├── popup.html/js
│   ├── content.js
│   ├── inject.js
│   ├── icons/
│   └── lib/
│
├── 🤖 CI/CD Setup
│   ├── .github/
│   │   ├── workflows/release.yml    ← Ana workflow
│   │   ├── ISSUE_TEMPLATE/
│   │   └── PULL_REQUEST_TEMPLATE.md
│   │
│   └── scripts/
│       ├── generate-release-notes.js
│       └── build-crx.js
│
└── 📚 Documentation
    ├── README.md              ← Ana dokümantasyon
    ├── QUICKSTART.md          ← 5dk başlangıç
    ├── INSTALLATION.md        ← Kurulum
    ├── CI-CD-PLAN.md          ← CI/CD detayları
    ├── RELEASE-WORKFLOW.md    ← Release kılavuzu
    └── GITHUB-SETUP.md        ← GitHub setup
```

---

## 🌳 Branch Sistemi

```
main              development
  │                   │
  │                   ├─ commit: feat
  │                   ├─ commit: fix
  │                   ├─ commit: docs
  │                   │
  │                   ├─ git tag v1.7.7
  │                   │  git push origin v1.7.7
  │                   │
  │        ┌──────────┤
  │        │  GitHub Actions
  │        │  ├─ Generate notes
  │        │  ├─ Build ZIP
  │        │  └─ Create release
  │        │
  ├────────┘ Auto merge
  │
  ├─ v1.7.7 (tagged)
  │
```

---

## 📝 Commit Convention

```bash
feat:     🚀 Yeni özellik
fix:      🐛 Bug fix
docs:     📚 Dokümantasyon
style:    🎨 UI/UX
perf:     ⚡ Performance
refactor: 🔨 Code quality
test:     🧪 Tests
chore:    🔧 Config/build

Örnek:
git commit -m "feat: 3D preview eklendi"
git commit -m "fix: export timeout düzeltildi"
git commit -m "docs: README güncellendi"
```

**Bu convention'ı kullan → Release notes kategorize edilir!**

---

## 🏷️ Version Sistemi

```
v{MAJOR}.{MINOR}.{PATCH}

MAJOR: Breaking changes     (1.x.x → 2.0.0)
MINOR: New features         (x.7.x → x.8.0)
PATCH: Bug fixes            (x.x.7 → x.x.8)

Örnekler:
v1.7.7 → v1.7.8  (bug fix)
v1.7.8 → v1.8.0  (new feature)
v1.9.5 → v2.0.0  (breaking change)
```

---

## 📦 Release Process

### 1. Development'ta Geliştir

```bash
git checkout development
# ... kod yaz ...
git add .
git commit -m "feat: yeni özellik"
git push origin development
```

### 2. Tag At

```bash
# Mevcut tag'leri gör
git tag

# Yeni tag oluştur
git tag v1.7.7

# Push et
git push origin v1.7.7
```

### 3. GitHub Actions Çalışır

```yaml
✅ v1.7.6...v1.7.7 arası commitleri toplar
✅ Kategorize eder (feat, fix, docs, etc)
✅ Release notes oluşturur
✅ 3D-Model-Exporter.zip paketler
✅ GitHub Release yapar
   Başlık: v1.7.7 - 2026.12.26
✅ Main branch'a merge eder
```

### 4. Release Hazır!

```
GitHub → Releases → v1.7.7 - 2026.12.26
├── Release Notes (kategorize)
├── 3D-Model-Exporter.zip
└── Merged to main ✓
```

---

## 🎯 Release Notes Örneği

```markdown
## 🎉 3D Model Exporter 1.7.7

**Release Date:** 2026.12.26

### 📦 Downloads
- 3D-Model-Exporter.zip

### ✨ Changes Since v1.7.6

#### 🚀 New Features
- ✨ 3D model preview eklendi (abc1234)
- ✨ FBX format desteği (def5678)

#### 🐛 Bug Fixes
- 🔧 Export timeout sorunu (ghi9012)

#### 📚 Documentation
- 📖 README güncellendi (jkl3456)

### 🔧 Installation
...
```

---

## 🔍 Troubleshooting

### Tag Silme

```bash
# Local
git tag -d v1.7.7

# Remote
git push origin :refs/tags/v1.7.7
```

### Actions Çalışmıyor

```
GitHub → Settings → Actions → General
✓ Read and write permissions
✓ Allow GitHub Actions to create and approve pull requests
```

### Merge Conflict

```bash
git checkout development
git merge main
# Çöz...
git push origin development
```

---

## 📚 Detaylı Dokümantasyon

| Dosya | Ne İçin? |
|-------|----------|
| **CI-CD-PLAN.md** | Teknik detaylar, nasıl çalışır |
| **RELEASE-WORKFLOW.md** | Kullanım kılavuzu (detaylı) |
| **GITHUB-SETUP.md** | İlk kurulum, GitHub ayarları |
| **BUILD-GUIDE.md** | Manual build, ZIP oluşturma |

---

## ✅ Quick Checklist

Kullanmaya başlamadan:

- [ ] GitHub repo oluşturuldu
- [ ] `development` branch var
- [ ] `.github/workflows/release.yml` commit edildi
- [ ] Actions enabled
- [ ] Test tag atıldı (v0.0.1)

Hepsi ✓ → **Hazırsın! 🚀**

---

## 🎓 Örnek Workflow

### Haftalık Cycle:

```bash
# Pazartesi
git checkout development
git pull

# Hafta içi - geliştirme
git commit -m "feat: X eklendi"
git commit -m "fix: Y düzeltildi"
git commit -m "docs: Z güncellendi"
git push

# Cuma - release
git tag v1.7.8
git push origin v1.7.8

# GitHub Actions çalışır (2-3 dk)
# Weekend - stable release kullanıma hazır!
```

---

## 🔗 Useful Links

- **Workflow File**: `.github/workflows/release.yml`
- **Scripts**: `scripts/generate-release-notes.js`
- **Actions**: `github.com/USERNAME/REPO/actions`
- **Releases**: `github.com/USERNAME/REPO/releases`

---

## 💡 Tips

1. **Convention kullan** → Otomatik kategorize
2. **Semantic versioning** → Tutarlı versiyon
3. **Test before tag** → Stable release
4. **Development'tan tag at** → Doğru branch
5. **main'e commit atma** → Sadece otomatik merge

---

**Sorular? → RELEASE-WORKFLOW.md**

**İlk kurulum? → GITHUB-SETUP.md**

**Teknik detaylar? → CI-CD-PLAN.md**
