#!/bin/bash
# Build script for 3D Model Exporter v0.0.6

VERSION="0.0.6"
BUILD_DIR="build"
DIST_DIR="dist"
PACKAGE_NAME="3D-Model-Exporter-v${VERSION}"

echo "🚀 Building 3D Model Exporter v${VERSION}"
echo "========================================"

# Clean previous builds
echo "🧹 Cleaning previous builds..."
rm -rf ${BUILD_DIR}
rm -rf ${DIST_DIR}
mkdir -p ${BUILD_DIR}
mkdir -p ${DIST_DIR}

# Copy essential files
echo "📦 Copying files..."
cp manifest.json ${BUILD_DIR}/
cp popup.html ${BUILD_DIR}/
cp popup.js ${BUILD_DIR}/
cp content.js ${BUILD_DIR}/
cp inject.js ${BUILD_DIR}/
cp -r lib ${BUILD_DIR}/
cp -r icons ${BUILD_DIR}/

# Copy documentation
echo "📚 Copying documentation..."
cp README.md ${BUILD_DIR}/
cp CHANGELOG.md ${BUILD_DIR}/
cp RELEASE-NOTES-v${VERSION}.md ${BUILD_DIR}/
cp VERSION ${BUILD_DIR}/
cp LICENSE ${BUILD_DIR}/ 2>/dev/null || echo "No LICENSE file"

# Create package
echo "📦 Creating package..."
cd ${BUILD_DIR}
zip -r "../${DIST_DIR}/${PACKAGE_NAME}.zip" ./*
cd ..

# Create checksum
echo "🔐 Creating checksum..."
cd ${DIST_DIR}
sha256sum "${PACKAGE_NAME}.zip" > "${PACKAGE_NAME}.sha256"
cd ..

echo ""
echo "✅ Build complete!"
echo "📦 Package: ${DIST_DIR}/${PACKAGE_NAME}.zip"
echo "🔐 Checksum: ${DIST_DIR}/${PACKAGE_NAME}.sha256"
echo ""
echo "📊 Package contents:"
unzip -l "${DIST_DIR}/${PACKAGE_NAME}.zip" | head -20
echo ""
echo "🎉 Ready for release!"
