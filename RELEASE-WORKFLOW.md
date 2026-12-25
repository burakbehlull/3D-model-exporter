# 🚀 Release Workflow - Nasıl Kullanılır?

## 📋 Hızlı Başlangıç

### Development Branch'da Çalışma

```bash
# 1. Development branch'a geç
git checkout development

# 2. Geliştirme yap
# ... kod değişiklikleri ...

# 3. Commit at (convention kullan!)
git add .
git commit -m "feat: 3D model preview eklendi"

# 4. Push et
git push origin development
```

### Release Yapma

```bash
# 5. Hazır olduğunda tag at
git tag v1.7.7

# 6. Tag'i push et
git push origin v1.7.7

# 7. GitHub Actions otomatik çalışır! 🎉
# 8. 2-3 dakika bekle
# 9. GitHub Releases'de yeni release görünür
# 10. main branch'a otomatik merge edilir
```

**HEPSİ BU KADAR! 🚀**

---

## 🎯 Detaylı Workflow

### 1. Development Ortamında Çalışma

```bash
# Always work on development branch
git checkout development

# Make changes
# ... edit files ...

# Commit with convention
git add .
git commit -m "feat: yeni özellik"
git push origin development

# More changes...
git commit -m "fix: bug düzeltme"
git push origin development

# More changes...
git commit -m "docs: README güncellendi"
git push origin development
```

### 2. Commit Convention (Önerilen)

Commit mesajlarını kategorize etmek için:

```bash
# 🚀 Yeni özellik
git commit -m "feat: 3D model preview eklendi"

# 🐛 Bug fix
git commit -m "fix: export timeout sorunu çözüldü"

# 📚 Dokümantasyon
git commit -m "docs: installation guide güncellendi"

# 🎨 UI/Style
git commit -m "style: popup tasarımı yenilendi"

# ⚡ Performance
git commit -m "perf: export hızı 2x artırıldı"

# 🔨 Refactor
git commit -m "refactor: inject.js yeniden düzenlendi"

# 🧪 Test
git commit -m "test: export testleri eklendi"

# 🔧 Chore (config, build, etc)
git commit -m "chore: dependencies güncellendi"
```

Bu convention'ı kullanırsanız, release notes otomatik kategorize edilir!

### 3. Version Tag Atma

```bash
# Check current version
git tag

# Create new version tag
git tag v1.7.7

# Or with annotation (recommended)
git tag -a v1.7.7 -m "Release v1.7.7: Added 3D preview"

# Push tag
git push origin v1.7.7
```

### 4. GitHub Actions Çalışır

Tag push ettiğiniz anda:

```
✅ Commits toplanır (önceki tag'den beri)
✅ Release notes generate edilir
✅ 3D-Model-Exporter.zip oluşturulur
✅ GitHub Release yapılır
✅ Main branch'a merge edilir
```

### 5. Release Kontrolü

GitHub'da kontrol et:

```
https://github.com/USERNAME/REPO/releases
```

Görmelisin:
- ✅ **v1.7.7 - 2026.12.26** başlıklı release
- ✅ **3D-Model-Exporter.zip** dosyası
- ✅ Kategorize edilmiş değişiklikler
- ✅ Tüm commit listesi

---

## 🔢 Version Numaralandırma

### Semantic Versioning

```
v{MAJOR}.{MINOR}.{PATCH}
  1  .  7  .  7
```

**Ne zaman artırılır?**

#### MAJOR (1.x.x → 2.0.0)
- Breaking changes
- API değişiklikleri
- Manifest major version change
- Örnekler:
  - `v1.9.5 → v2.0.0` (Manifest V3 → V4)
  - `v2.5.1 → v3.0.0` (API completely redesigned)

#### MINOR (x.1.x → x.2.0)
- Yeni özellikler
- Geriye dönük uyumlu
- Örnekler:
  - `v1.7.7 → v1.8.0` (Yeni export format: FBX)
  - `v1.8.0 → v1.9.0` (Scene preview özelliği)

#### PATCH (x.x.1 → x.x.2)
- Bug fixes
- Küçük iyileştirmeler
- Örnekler:
  - `v1.7.7 → v1.7.8` (Export bug fix)
  - `v1.7.8 → v1.7.9` (UI glitch fix)

### Örnekler

```bash
# Bug fix release
git tag v1.7.8
git push origin v1.7.8

# New feature release
git tag v1.8.0
git push origin v1.8.0

# Breaking change release
git tag v2.0.0
git push origin v2.0.0
```

---

## 📊 Release Notes Örneği

### Generated Output:

```markdown
## 🎉 3D Model Exporter 1.7.7

**Release Date:** 2026.12.26

### 📦 Downloads
- 3D-Model-Exporter.zip
- 3D-Model-Exporter.crx

### ✨ Changes Since v1.7.6

#### 🚀 New Features
- ✨ 3D model preview eklendi (abc1234)
- ✨ FBX format desteği (def5678)

#### 🐛 Bug Fixes
- 🔧 Export timeout sorunu çözüldü (ghi9012)
- 🔧 CORS hatası düzeltildi (jkl3456)

#### ⚡ Performance Improvements
- ⚡ Export hızı 2x artırıldı (mno7890)

#### 🎨 UI/UX Improvements
- 🎨 Popup tasarımı yenilendi (pqr1234)

#### 📚 Documentation
- 📖 README güncellendi (stu5678)
- 📖 Yeni örnekler eklendi (vwx9012)

---

### 🔧 Installation
...
```

---

## 🔍 Troubleshooting

### Tag zaten varsa?

```bash
# Error: tag 'v1.7.7' already exists

# Silip yeniden oluştur
git tag -d v1.7.7
git push origin :refs/tags/v1.7.7

# Yeni tag oluştur
git tag v1.7.7
git push origin v1.7.7
```

### Wrong branch'tan tag attım?

```bash
# Tag'i sil
git tag -d v1.7.7
git push origin :refs/tags/v1.7.7

# Development'a geç
git checkout development

# Tekrar oluştur
git tag v1.7.7
git push origin v1.7.7
```

### Release başarısız oldu?

GitHub Actions'ta kontrol et:
```
https://github.com/USERNAME/REPO/actions
```

Hata loglarına bak:
- ❌ Commit fetch failed?
- ❌ ZIP creation failed?
- ❌ Merge conflict?

### Main'e merge olmadı?

Manuel merge:
```bash
git checkout main
git merge development
git push origin main
```

---

## 📅 Release Cadence (Önerilen)

### Haftalık Pattern

```
Monday-Friday: Development
  - Commits to development branch
  - Feature development
  - Bug fixes
  - Testing

Friday/End of Week: Release (optional)
  - Review changes
  - git tag v1.7.8
  - git push origin v1.7.8
  - Automatic release

Weekend: Stable
  - Main branch is stable
  - Users can download
```

### Hotfix Pattern

```
Critical Bug Found:
  1. Fix on development
  2. Immediate tag: v1.7.8
  3. Push tag
  4. Auto-release in 2-3 minutes
  5. Users get fix immediately
```

---

## 🎯 Best Practices

### ✅ DO:

- ✅ Always tag from **development** branch
- ✅ Use **semantic versioning**
- ✅ Write **descriptive commits** with convention
- ✅ Test before tagging
- ✅ Check previous tag: `git tag`
- ✅ Increment version logically

### ❌ DON'T:

- ❌ Tag from main branch
- ❌ Skip versions (v1.7.7 → v1.9.0)
- ❌ Use random version numbers
- ❌ Commit directly to main
- ❌ Forget to push tag: `git push origin v1.7.7`
- ❌ Create duplicate tags

---

## 📋 Pre-Release Checklist

Yeni version release etmeden önce:

- [ ] Tüm değişiklikler development'ta committed
- [ ] Extension test edildi (test-page.html)
- [ ] README güncel
- [ ] manifest.json version'ı doğru mu? (optional - tag kullanılır)
- [ ] Breaking changes var mı? (MAJOR version artır)
- [ ] Previous tag kontrol edildi: `git tag`
- [ ] Next version numarası belirlendi
- [ ] Ready to release!

```bash
# Release!
git tag v1.7.7
git push origin v1.7.7

# Wait for Actions to complete
# Check: https://github.com/USERNAME/REPO/actions

# Done! 🎉
```

---

## 🎉 Release Sonrası

### Kullanıcılara Duyuru

```markdown
🎉 **New Release: v1.7.7**

We've just released version 1.7.7 with exciting new features!

**Download:** https://github.com/USERNAME/REPO/releases/tag/v1.7.7

**What's New:**
- 3D model preview
- FBX format support
- Performance improvements

**Update Instructions:**
1. Download 3D-Model-Exporter.zip
2. Remove old extension
3. Load new extension

Enjoy! 🚀
```

### Changelog Güncelleme (Optional)

```bash
# CHANGELOG.md oluştur/güncelle
echo "## [1.7.7] - 2026-12-26" >> CHANGELOG.md
cat release-notes.md >> CHANGELOG.md

git add CHANGELOG.md
git commit -m "docs: update changelog for v1.7.7"
git push origin development
```

---

## 🔗 Useful Commands

```bash
# Show all tags
git tag

# Show latest tag
git describe --tags --abbrev=0

# Show commits since last tag
git log $(git describe --tags --abbrev=0)..HEAD --oneline

# Show commit count since last tag
git rev-list $(git describe --tags --abbrev=0)..HEAD --count

# Delete local tag
git tag -d v1.7.7

# Delete remote tag
git push origin :refs/tags/v1.7.7

# Create annotated tag
git tag -a v1.7.7 -m "Release v1.7.7"

# Push all tags
git push origin --tags

# Fetch all tags
git fetch --tags
```

---

**Artık release workflow'unu biliyorsun! 🎉**

**Hızlı özet:**
1. Development'ta geliştir
2. `git tag v1.7.7` ile tag at
3. `git push origin v1.7.7` ile push et
4. GitHub Actions otomatik çalışır
5. Release hazır! 🚀
